'use client'

import { useState } from 'react'

type Pitches = {
  email: { subject: string; body: string }
  whatsapp: string
  linkedin: string
  followup: string
}

type Tab = 'email' | 'whatsapp' | 'linkedin' | 'followup'

const SERVICE_TYPES = [
  'Website (nieuw of redesign)',
  'Mobiele app (iOS/Android)',
  'Web app / platform',
  'Automatisering / maatwerk',
]

const TAB_CONFIG: { key: Tab; emoji: string; label: string }[] = [
  { key: 'email', emoji: '📧', label: 'E-mail' },
  { key: 'whatsapp', emoji: '📱', label: 'WhatsApp' },
  { key: 'linkedin', emoji: '💼', label: 'LinkedIn' },
  { key: 'followup', emoji: '🔄', label: 'Follow-up' },
]

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
    >
      {copied ? '✅ Gekopieerd!' : '📋 Kopieer'}
    </button>
  )
}

export default function Home() {
  const [companyName, setCompanyName] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [serviceType, setServiceType] = useState(SERVICE_TYPES[0])
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [pitches, setPitches] = useState<Pitches | null>(null)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState<Tab>('email')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setPitches(null)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName, websiteUrl, serviceType, description }),
      })

      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setPitches(data)
      setActiveTab('email')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Er ging iets mis')
    } finally {
      setLoading(false)
    }
  }

  const getTabContent = (tab: Tab): string => {
    if (!pitches) return ''
    if (tab === 'email') return `Onderwerp: ${pitches.email.subject}\n\n${pitches.email.body}`
    return pitches[tab]
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white text-lg font-bold">
              N
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Newlin Pitch Engine</h1>
              <p className="text-sm text-gray-500">Persoonlijke cold outreach in seconden</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Bedrijfsnaam *
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="bijv. Zieleman Auto Nieuwleusen"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition text-gray-900 placeholder-gray-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Website URL
              </label>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://voorbeeld.nl"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition text-gray-900 placeholder-gray-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Wat bied jij aan? *
              </label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition text-gray-900 bg-white"
              >
                {SERVICE_TYPES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Korte beschrijving van het bedrijf{' '}
                <span className="text-gray-400 font-normal">(optioneel)</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="bijv. Autobedrijf in Nieuwleusen, verkoop + APK, ~5 medewerkers, verouderde website"
                rows={2}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition text-gray-900 placeholder-gray-400 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !companyName}
              className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="animate-spin">⏳</span>
                  Pitches genereren...
                </>
              ) : (
                <>✨ Genereer pitches</>
              )}
            </button>
          </form>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Results */}
        {pitches && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-gray-100">
              {TAB_CONFIG.map(({ key, emoji, label }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${
                    activeTab === key
                      ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <span className="hidden sm:inline">{emoji} </span>{label}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="p-6">
              {activeTab === 'email' && (
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Onderwerp</span>
                      <CopyButton text={pitches.email.subject} />
                    </div>
                    <div className="bg-gray-50 rounded-xl px-4 py-3 text-gray-800 font-medium text-sm">
                      {pitches.email.subject}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Bericht</span>
                      <CopyButton text={`Onderwerp: ${pitches.email.subject}\n\n${pitches.email.body}`} />
                    </div>
                    <div className="bg-gray-50 rounded-xl px-4 py-3 text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">
                      {pitches.email.body}
                    </div>
                  </div>
                </div>
              )}

              {activeTab !== 'email' && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {TAB_CONFIG.find(t => t.key === activeTab)?.label} bericht
                    </span>
                    <CopyButton text={getTabContent(activeTab)} />
                  </div>
                  <div className="bg-gray-50 rounded-xl px-4 py-3 text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">
                    {pitches[activeTab] as string}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 pb-4">
              <button
                onClick={() => {
                  setPitches(null)
                  setCompanyName('')
                  setWebsiteUrl('')
                  setDescription('')
                }}
                className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
              >
                ↩ Nieuwe pitch
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
