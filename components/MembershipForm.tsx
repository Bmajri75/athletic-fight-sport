// components/MembershipForm.tsx
// Formulaire d'adhésion : choix du type, coordonnées, puis redirection vers Stripe.
// Les prix affichés sont INFORMATIFS : le serveur relit les vrais prix.
'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import type { MembershipId } from '@/content/memberships'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionary'

export interface MembershipOption {
  id: MembershipId
  name: string
  description: string
  priceLabel: string
}

const inputClass =
  'w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-red-500 focus:outline-none'

export default function MembershipForm({ locale, options }: { locale: Locale; options: MembershipOption[] }) {
  const dict = getDictionary(locale)
  const t = dict.membership
  const [type, setType] = useState<MembershipId>(options[0].id)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const selected = options.find((o) => o.id === type) ?? options[0]

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    setSubmitting(true)
    const data = new FormData(event.currentTarget)
    try {
      const response = await fetch('/api/membership', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          locale,
          firstName: data.get('firstName'),
          lastName: data.get('lastName'),
          email: data.get('email'),
          phone: data.get('phone'),
          adult: data.get('adult') === 'on',
          cgvAccepted: data.get('cgv') === 'on',
        }),
      })
      const result = await response.json()
      if (response.ok && result.url) {
        window.location.assign(result.url)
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
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Choix du type d'adhésion */}
      <div className="grid md:grid-cols-2 gap-4">
        {options.map((o) => (
          <label
            key={o.id}
            className={`block cursor-pointer rounded-xl border p-6 transition ${
              type === o.id ? 'border-red-500 bg-gray-800' : 'border-gray-700 bg-gray-800/50 hover:border-gray-500'
            }`}
          >
            <input
              type="radio"
              name="type"
              value={o.id}
              checked={type === o.id}
              onChange={() => setType(o.id)}
              className="sr-only"
            />
            <p className="font-semibold text-lg">{o.name}</p>
            <p className="text-3xl font-bold my-2">{o.priceLabel}</p>
            <p className="text-sm text-gray-400">{o.description}</p>
            <p className="text-xs text-gray-500 mt-2">{t.validity}</p>
          </label>
        ))}
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 space-y-4 max-w-xl">
        <h2 className="text-xl font-bold">{t.formTitle}</h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">
            {dict.booking.firstName}
            <input name="firstName" required maxLength={80} autoComplete="given-name" className={inputClass} />
          </label>
          <label className="text-sm">
            {dict.booking.lastName}
            <input name="lastName" required maxLength={80} autoComplete="family-name" className={inputClass} />
          </label>
        </div>
        <label className="block text-sm">
          {dict.booking.email}
          <input name="email" type="email" required maxLength={200} autoComplete="email" className={inputClass} />
        </label>
        <label className="block text-sm">
          {dict.booking.phone}
          <input name="phone" type="tel" required pattern="[+0-9 ().\-]{6,30}" autoComplete="tel" className={inputClass} />
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="adult" required className="mt-1" />
          <span>{dict.booking.adult}</span>
        </label>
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
        <p className="text-xs text-gray-400">{t.adultsOnly}</p>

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
          {submitting ? dict.booking.submitting : t.pay(selected.priceLabel)}
        </button>
        <p className="text-xs text-gray-400">{dict.booking.securePayment}</p>
      </div>
    </form>
  )
}
