// components/BookingForm.tsx
// Formulaire de réservation (composant "client" : il réagit aux clics et envoie
// les données à /api/checkout, puis redirige vers la page de paiement Stripe).
//
// Les montants affichés ici sont seulement INFORMATIFS : le serveur recalcule
// tout lui-même et ignore ce que le navigateur pourrait prétendre.
'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import type { FormuleId } from '@/content/stages'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionary'
import { formatPrice } from '@/lib/stages/format'

export interface FormuleOption {
  id: FormuleId
  name: string
  firstPaymentLabel: string // ex. "180 €"
  firstPaymentCents: number
}

interface Props {
  locale: Locale
  stageSlug: string
  formules: FormuleOption[]
  disciplines: string[]
  currency: string
  membershipFeeCents: number // adhésion séjours sportifs (20 €)
}

const inputClass =
  'w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-red-500 focus:outline-none'

export default function BookingForm({ locale, stageSlug, formules, disciplines, currency, membershipFeeCents }: Props) {
  const t = getDictionary(locale).booking
  const [formule, setFormule] = useState<FormuleId>(formules[0].id)
  const [membership, setMembership] = useState<'existing' | 'sejour'>('sejour')
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const selected = formules.find((f) => f.id === formule) ?? formules[0]
  const fee = formatPrice(membershipFeeCents, currency, locale)
  const totalNow = formatPrice(
    selected.firstPaymentCents + (membership === 'sejour' ? membershipFeeCents : 0),
    currency,
    locale,
  )

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    setSubmitting(true)

    const data = new FormData(event.currentTarget)
    const payload = {
      stageSlug,
      formule,
      locale,
      firstName: data.get('firstName'),
      lastName: data.get('lastName'),
      email: data.get('email'),
      phone: data.get('phone'),
      level: data.get('level'),
      discipline: data.get('discipline'),
      adult: data.get('adult') === 'on',
      membership,
      cgvAccepted: data.get('cgv') === 'on',
    }

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json()
      if (response.ok && result.url) {
        window.location.assign(result.url) // vers la page de paiement Stripe
        return
      }
      const code = result.error as keyof typeof t.errors
      setErrorMessage(t.errors[code] ?? t.errors.server_error)
    } catch {
      setErrorMessage(t.errors.server_error)
    }
    setSubmitting(false)
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-800 border border-gray-700 rounded-xl p-6 space-y-4">
      <h2 className="text-xl font-bold">{t.title}</h2>

      {formules.length > 1 && (
        <fieldset>
          <legend className="text-sm text-gray-400 mb-2">{t.formule}</legend>
          {formules.map((f) => (
            <label key={f.id} className="flex items-center gap-2 text-sm mb-1">
              <input
                type="radio"
                name="formule"
                value={f.id}
                checked={formule === f.id}
                onChange={() => setFormule(f.id)}
              />
              {f.name}
            </label>
          ))}
        </fieldset>
      )}

      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm">
          {t.firstName}
          <input name="firstName" required maxLength={80} autoComplete="given-name" className={inputClass} />
        </label>
        <label className="text-sm">
          {t.lastName}
          <input name="lastName" required maxLength={80} autoComplete="family-name" className={inputClass} />
        </label>
      </div>
      <label className="block text-sm">
        {t.email}
        <input name="email" type="email" required maxLength={200} autoComplete="email" className={inputClass} />
      </label>
      <label className="block text-sm">
        {t.phone}
        <input
          name="phone"
          type="tel"
          required
          pattern="[+0-9 ().\-]{6,30}"
          autoComplete="tel"
          className={inputClass}
        />
      </label>
      <label className="block text-sm">
        {t.level}
        <select name="level" required className={inputClass} defaultValue="beginner">
          <option value="beginner">{t.levels.beginner}</option>
          <option value="intermediate">{t.levels.intermediate}</option>
          <option value="advanced">{t.levels.advanced}</option>
        </select>
      </label>
      <label className="block text-sm">
        {t.discipline}
        <select name="discipline" required className={inputClass} defaultValue="all">
          <option value="all">{t.allDisciplines}</option>
          {disciplines.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>

      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="adult" required className="mt-1" />
        <span>{t.adult}</span>
      </label>
      <fieldset className="border border-gray-700 rounded-lg p-3">
        <legend className="text-sm text-gray-400 px-1">{t.membershipTitle}</legend>
        <label className="flex items-start gap-2 text-sm mb-2">
          <input
            type="radio"
            name="membership"
            value="sejour"
            checked={membership === 'sejour'}
            onChange={() => setMembership('sejour')}
            className="mt-1"
          />
          <span>{t.membershipNew(fee)}</span>
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input
            type="radio"
            name="membership"
            value="existing"
            checked={membership === 'existing'}
            onChange={() => setMembership('existing')}
            className="mt-1"
          />
          <span>{t.membershipExisting}</span>
        </label>
      </fieldset>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="cgv" required className="mt-1" />
        <span>
          {t.cgvBefore}
          <Link href={`/${locale}/cgv`} target="_blank" className="underline hover:text-white">
            {t.cgvLink}
          </Link>
          {t.cgvAfter}
        </span>
      </label>

      {errorMessage && (
        <p role="alert" className="text-sm text-red-400">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white font-semibold px-6 py-4 rounded-lg transition"
      >
        {submitting ? t.submitting : t.submitDeposit(selected.firstPaymentLabel)}
      </button>
      {membership === 'sejour' && <p className="text-sm text-gray-300 font-semibold">{t.totalNow(totalNow)}</p>}
      <p className="text-xs text-gray-400">{t.securePayment}</p>
    </form>
  )
}
