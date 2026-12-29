import type { Actions } from './$types'
import { env } from 'node:process'
import { fail } from '@sveltejs/kit'
import { createTransport } from 'nodemailer'
import { z } from 'zod'
import { describeRequest, topics } from '#lib/catalog.js'
import { t } from '#lib/i18n.js'
import { recipient } from '#lib/studio.js'

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(254),
  tel: z.string().max(40),
  date: z.union([
    z.literal(''),
    z.iso.date(),
  ]),
  budget: z.string().max(80),
  topic: z.string().refine(value => topics.includes(value)),
  message: z.string().trim().min(1).max(5000),
  companyUrl: z.literal(''),
})
const attempts = new Map<string, number[]>()

export function load() {
  return {
    directSend: Boolean(env.SMTP_HOST && env.SMTP_FROM),
  }
}

export const actions = {
  default: async ({ request, url, getClientAddress }) => {
    const data = await request.formData()
    const values = Object.fromEntries(Object.keys(schema.shape).map(key => [
      key,
      String(data.get(key) ?? '').slice(0, 5001),
    ]))
    const result = schema.safeParse(values)
    if (!result.success)
      return fail(400, { issue: 'invalid', values })

    const contact = result.data
    const text = [
      ...([
        'name',
        'email',
        'tel',
        'date',
        'budget',
      ] as const).map(key => contact[key] && `${t(`${key}Field`)} : ${contact[key]}`),
      describeRequest(url.searchParams, t),
      contact.message,
    ].filter(Boolean).join('\n')
    const draft = `?subject=${encodeURIComponent(t(contact.topic))}&body=${encodeURIComponent(text)}`
    if (!env.SMTP_HOST || !env.SMTP_FROM)
      return { draft, values }

    const now = Date.now()
    const ip = getClientAddress()
    for (const [key, times] of attempts) {
      if (times[times.length - 1] <= now - 600000)
        attempts.delete(key)
    }
    const recent = (attempts.get(ip) ?? []).filter(time => time > now - 600000)
    if (recent.length >= 5)
      return fail(429, { issue: 'slow', values })
    attempts.set(ip, [...recent, now])

    const port = Number(env.SMTP_PORT || 587)
    const mail = createTransport({
      host: env.SMTP_HOST,
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      auth: env.SMTP_USER
        ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
        : undefined,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    })
    try {
      await mail.sendMail({
        from: env.SMTP_FROM,
        to: recipient,
        replyTo: contact.email,
        subject: `Studio Produc’son — ${t(contact.topic)}`,
        text,
      })
      return { sent: true }
    }
    catch {
      return fail(502, { issue: 'unavailable', values, draft })
    }
  },
} satisfies Actions
