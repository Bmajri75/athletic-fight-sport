// components/PayBalanceButton.tsx
// Bouton « Payer le solde » : demande une page de paiement au serveur puis y redirige.
'use client'

import { useState } from 'react'

interface Props {
  token: string
  label: string
  loadingLabel: string
  errorLabel: string
}

export default function PayBalanceButton({ token, label, loadingLabel, errorLabel }: Props) {
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  async function pay() {
    setLoading(true)
    setFailed(false)
    try {
      const response = await fetch('/api/balance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
      const result = await response.json()
      if (response.ok && result.url) {
        window.location.assign(result.url)
        return
      }
    } catch {
      // affiché ci-dessous
    }
    setFailed(true)
    setLoading(false)
  }

  return (
    <div>
      <button
        type="button"
        onClick={pay}
        disabled={loading}
        className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white font-semibold px-6 py-4 rounded-lg transition"
      >
        {loading ? loadingLabel : label}
      </button>
      {failed && (
        <p role="alert" className="text-sm text-red-400 mt-2">
          {errorLabel}
        </p>
      )}
    </div>
  )
}
