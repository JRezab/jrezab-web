// Kontaktní formulář → e-mail přes Resend. Bez klíče se při vývoji zpráva jen vypíše do logu.
import { createHash } from 'node:crypto'

const HOUR = 36e5
const PER_IP = 3
const PER_DAY = 40
const recent = new Map<string, number[]>()
let day: number[] = []

function allowed(ip: string) {
  const now = Date.now()
  for (const [k, times] of recent) if (times.every(t => now - t > HOUR)) recent.delete(k)
  day = day.filter(t => now - t < 24 * HOUR)
  const mine = (recent.get(ip) ?? []).filter(t => now - t < HOUR)
  if (mine.length >= PER_IP || day.length >= PER_DAY) return false
  recent.set(ip, [...mine, now])
  day.push(now)
  return true
}

export default defineEventHandler(async (event) => {
  const body = await readBody<Record<string, unknown>>(event).catch(() => null)
  if (!body || typeof body !== 'object') throw createError({ statusCode: 400, statusMessage: 'Bad Request' })

  // skryté pole vyplní jen robot, člověk formulář nestihne dřív než za 3 s; robot se nic nedozví
  if (body.web || !(Number(body.after) >= 3000)) return { ok: true, test: false }

  if (checkContact(body).length) throw createError({ statusCode: 422, statusMessage: 'Unprocessable Entity' })
  const { resendApiKey, contactTo, contactFrom } = useRuntimeConfig(event)
  const ready = Boolean(resendApiKey && contactTo)
  if (!ready && !import.meta.dev) throw createError({ statusCode: 503, statusMessage: 'Service Unavailable' })

  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'neznámá'
  if (!allowed(ip)) throw createError({ statusCode: 429, statusMessage: 'Too Many Requests' })

  // jméno jde do předmětu, proto bez zalomení řádků
  const name = String(body.name).trim().replace(/\s+/g, ' ')
  const email = String(body.email).trim()
  const message = String(body.message).trim()

  if (!ready) {
    console.log(`[kontakt, zkušební režim] ${name} <${email}>\n${message}`)
    return { ok: true, test: true }
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'authorization': `Bearer ${resendApiKey}`,
      'content-type': 'application/json',
      // dvojklik na odeslání nepošle zprávu dvakrát
      'idempotency-key': createHash('sha256').update(`${email}\n${message}`).digest('hex')
    },
    body: JSON.stringify({ from: contactFrom, to: [contactTo], reply_to: email, subject: `jrezab.cz: ${name}`, text: `${message}\n\n${name}\n${email}` }),
    signal: AbortSignal.timeout(15e3)
  }).catch(() => null)
  if (!res?.ok) {
    console.error('[kontakt] Resend', res?.status, (await res?.text().catch(() => ''))?.slice(0, 300))
    throw createError({ statusCode: 502, statusMessage: 'Bad Gateway' })
  }
  return { ok: true, test: false }
})
