// Pravidla formuláře, společná pro prohlížeč i server. Texty chyb jsou v i18n/locales (kontakt.errors).

export interface ContactInput { name: string, email: string, message: string }

export const LIMITS = { name: 100, email: 254, message: 4000 }

export function checkContact(v: Partial<Record<keyof ContactInput, unknown>>) {
  const errors: { name: keyof ContactInput, code: 'name' | 'email' | 'message' | 'long' }[] = []
  const text = (k: keyof ContactInput) => typeof v[k] === 'string' ? (v[k] as string).trim() : ''
  if (!text('name')) errors.push({ name: 'name', code: 'name' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text('email'))) errors.push({ name: 'email', code: 'email' })
  if (text('message').length < 10) errors.push({ name: 'message', code: 'message' })
  for (const k of Object.keys(LIMITS) as (keyof ContactInput)[]) {
    if (text(k).length > LIMITS[k]) errors.push({ name: k, code: 'long' })
  }
  return errors
}
