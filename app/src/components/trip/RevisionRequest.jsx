import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { addRevision } from '../../services/firestoreService'
import { reviseTravelPlan } from '../../services/geminiService'

const QUICK_SUGGESTIONS = [
  'Daha az aktivite, daha çok dinlenme zamanı ekle',
  'Bütçeyi düşür, ekonomik alternatifler öner',
  'Gastronomi deneyimlerini artır',
  'Daha kültürel ve tarihi yerler ekle',
  'Doğa aktivitelerini artır',
  'Konaklama değiştir, merkezi bir yer öner',
]

export default function RevisionRequest({ planId, currentPlan, onClose }) {
  const { currentUser } = useAuth()
  const [feedback, setFeedback] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!feedback.trim()) { setError('Lütfen geri bildirim girin.'); return }
    setError('')
    setLoading(true)
    try {
      const revisedPlan = await reviseTravelPlan(currentPlan, feedback)
      await addRevision(planId, currentUser.uid, feedback, revisedPlan)
      onClose()
    } catch (err) {
      console.error(err)
      setError('Plan revize edilirken hata oluştu.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-800">Plan Revizyonu</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none">
            ×
          </button>
        </div>

        <div className="p-6">
          <p className="text-sm text-slate-500 mb-4">
            Planınızda ne değişmesini istiyorsunuz? AI planı buna göre güncelleyecek.
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 text-sm mb-4">
              {error}
            </div>
          )}

          <div className="mb-4">
            <p className="text-xs text-slate-400 mb-2 font-medium uppercase tracking-wide">Hızlı Öneriler</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFeedback(s)}
                  className="text-xs px-3 py-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 rounded-full transition-colors border border-slate-200 hover:border-blue-300"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={4}
              className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Örn: Konaklama daha merkezi bir yerde olsun, akşam yemekleri için daha iyi restoranlar öner..."
            />
            <div className="flex gap-3 mt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border border-slate-300 text-slate-600 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {loading ? '🤖 Revize ediliyor...' : '🤖 Planı Güncelle'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
