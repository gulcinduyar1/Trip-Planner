import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { createTravelPlan, updateTravelPlan } from '../../services/firestoreService'
import { generateTravelPlan } from '../../services/geminiService'
import LoadingSpinner from '../common/LoadingSpinner'

const INTERESTS = [
  { id: 'cultural', label: 'Kültürel', icon: '🏛️' },
  { id: 'nature', label: 'Doğa', icon: '🏔️' },
  { id: 'gastronomy', label: 'Gastronomi', icon: '🍽️' },
  { id: 'entertainment', label: 'Eğlence', icon: '🎭' },
  { id: 'shopping', label: 'Alışveriş', icon: '🛍️' },
  { id: 'beach', label: 'Deniz & Plaj', icon: '🏖️' },
  { id: 'history', label: 'Tarih', icon: '🏺' },
  { id: 'sport', label: 'Spor', icon: '⚽' },
]

const TRANSPORTS = [
  { id: 'plane', label: 'Uçak', icon: '✈️' },
  { id: 'train', label: 'Tren', icon: '🚂' },
  { id: 'bus', label: 'Otobüs', icon: '🚌' },
  { id: 'car', label: 'Araç Kiralama', icon: '🚗' },
  { id: 'ferry', label: 'Feribot', icon: '⛴️' },
]

export default function TripCriteria() {
  const { currentUser, userProfile } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [criteria, setCriteria] = useState({
    from: '',
    to: '',
    startDate: '',
    endDate: '',
    budget: '',
    transport: 'plane',
    interests: userProfile?.interests || [],
  })

  function toggleInterest(id) {
    setCriteria((c) => ({
      ...c,
      interests: c.interests.includes(id)
        ? c.interests.filter((i) => i !== id)
        : [...c.interests, id],
    }))
  }

  function validate() {
    if (!criteria.from.trim()) return 'Kalkış noktası gerekli.'
    if (!criteria.to.trim()) return 'Varış noktası gerekli.'
    if (!criteria.startDate) return 'Başlangıç tarihi gerekli.'
    if (!criteria.endDate) return 'Bitiş tarihi gerekli.'
    if (new Date(criteria.endDate) <= new Date(criteria.startDate)) return 'Bitiş tarihi başlangıçtan sonra olmalı.'
    if (!criteria.budget || +criteria.budget < 100) return 'Geçerli bir bütçe girin.'
    if (criteria.interests.length === 0) return 'En az bir ilgi alanı seç.'
    return null
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const err = validate()
    if (err) { setError(err); return }
    setError('')
    setLoading(true)
    try {
      const planId = await createTravelPlan(currentUser.uid, criteria)
      const plan = await generateTravelPlan(criteria, userProfile)
      await updateTravelPlan(planId, { currentPlan: plan, status: 'finalized' })
      navigate(`/trip/${planId}`)
    } catch (e) {
      console.error(e)
      setError('Plan oluşturulurken hata oluştu. API anahtarlarınızı kontrol edin.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner message="AI seyahat planınız oluşturuluyor..." />
          <p className="text-slate-400 text-sm mt-2">Bu 10-20 saniye sürebilir</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold text-slate-800 mb-1">Yeni Seyahat Planı</h1>
      <p className="text-slate-400 text-sm mb-8">Kriterlerinizi girin, AI sizin için plan oluştursun</p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 text-sm mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-semibold text-slate-700">Rota Bilgileri</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Kalkış Noktası</label>
              <input
                type="text"
                required
                value={criteria.from}
                onChange={(e) => setCriteria({ ...criteria, from: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="İstanbul"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Varış Noktası</label>
              <input
                type="text"
                required
                value={criteria.to}
                onChange={(e) => setCriteria({ ...criteria, to: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Kapadokya"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Başlangıç Tarihi</label>
              <input
                type="date"
                required
                value={criteria.startDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setCriteria({ ...criteria, startDate: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Bitiş Tarihi</label>
              <input
                type="date"
                required
                value={criteria.endDate}
                min={criteria.startDate || new Date().toISOString().split('T')[0]}
                onChange={(e) => setCriteria({ ...criteria, endDate: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-semibold text-slate-700">Bütçe & Ulaşım</h2>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Toplam Bütçe (TL)</label>
            <input
              type="number"
              required
              min="100"
              value={criteria.budget}
              onChange={(e) => setCriteria({ ...criteria, budget: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="5000"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">Ulaşım Tercihi</label>
            <div className="flex flex-wrap gap-2">
              {TRANSPORTS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCriteria({ ...criteria, transport: t.id })}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                    criteria.transport === t.id
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <span>{t.icon}</span> {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-700 mb-3">İlgi Alanları</h2>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleInterest(item.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                  criteria.interests.includes(item.id)
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <span>{item.icon}</span> {item.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors"
        >
          🤖 AI ile Plan Oluştur
        </button>
      </form>
    </div>
  )
}
