import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { saveUserProfile } from '../../services/firestoreService'

const INTERESTS = [
  { id: 'cultural', label: 'Kültürel Geziler', icon: '🏛️' },
  { id: 'nature', label: 'Doğa & Macera', icon: '🏔️' },
  { id: 'gastronomy', label: 'Gastronomi', icon: '🍽️' },
  { id: 'entertainment', label: 'Eğlence & Gece Hayatı', icon: '🎭' },
  { id: 'shopping', label: 'Alışveriş', icon: '🛍️' },
  { id: 'beach', label: 'Deniz & Plaj', icon: '🏖️' },
  { id: 'history', label: 'Tarih & Arkeoloji', icon: '🏺' },
  { id: 'sport', label: 'Spor & Aktivite', icon: '⚽' },
]

const TRANSPORT_OPTIONS = [
  { id: 'plane', label: 'Uçak', icon: '✈️' },
  { id: 'train', label: 'Tren', icon: '🚂' },
  { id: 'bus', label: 'Otobüs', icon: '🚌' },
  { id: 'car', label: 'Araç Kiralama', icon: '🚗' },
  { id: 'ferry', label: 'Feribot', icon: '⛴️' },
]

export default function ProfileSetup() {
  const { currentUser, setUserProfile } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [profile, setProfile] = useState({
    interests: [],
    transportPreferences: [],
    travelStyle: 'balanced',
    pace: 'moderate',
    budgetRange: { min: 1000, max: 5000 },
  })

  function toggleInterest(id) {
    setProfile((p) => ({
      ...p,
      interests: p.interests.includes(id)
        ? p.interests.filter((i) => i !== id)
        : [...p.interests, id],
    }))
  }

  function toggleTransport(id) {
    setProfile((p) => ({
      ...p,
      transportPreferences: p.transportPreferences.includes(id)
        ? p.transportPreferences.filter((t) => t !== id)
        : [...p.transportPreferences, id],
    }))
  }

  async function handleFinish() {
    setLoading(true)
    try {
      const updatedProfile = { ...profile, profileComplete: true }
      await saveUserProfile(currentUser.uid, updatedProfile)
      setUserProfile(updatedProfile)
      navigate('/dashboard')
    } catch {
      alert('Profil kaydedilemedi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-2xl p-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-xl font-bold text-slate-800">Profil Kurulumu</h1>
            <span className="text-sm text-slate-400">{step} / 3</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {step === 1 && (
          <div>
            <h2 className="text-lg font-semibold text-slate-700 mb-1">İlgi Alanlarını Seç</h2>
            <p className="text-slate-400 text-sm mb-6">En az 2 ilgi alanı seç</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {INTERESTS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleInterest(item.id)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-sm font-medium ${
                    profile.interests.includes(item.id)
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600'
                  }`}
                >
                  <span className="text-2xl">{item.icon}</span>
                  <span className="text-center leading-tight">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-lg font-semibold text-slate-700 mb-1">Ulaşım Tercihleri</h2>
            <p className="text-slate-400 text-sm mb-6">Tercih ettiğin ulaşım araçlarını seç</p>
            <div className="flex flex-wrap gap-3 mb-8">
              {TRANSPORT_OPTIONS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleTransport(item.id)}
                  className={`flex items-center gap-2 px-5 py-3 rounded-xl border-2 transition-all font-medium text-sm ${
                    profile.transportPreferences.includes(item.id)
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600'
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>

            <h2 className="text-lg font-semibold text-slate-700 mb-4">Seyahat Temposu</h2>
            <div className="flex gap-3">
              {[
                { id: 'slow', label: 'Yavaş & Sakin', desc: 'Az aktivite, çok dinlenme' },
                { id: 'moderate', label: 'Dengeli', desc: 'Orta tempo' },
                { id: 'fast', label: 'Yoğun', desc: 'Maksimum aktivite' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setProfile({ ...profile, pace: opt.id })}
                  className={`flex-1 p-4 rounded-xl border-2 text-left transition-all ${
                    profile.pace === opt.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="font-medium text-sm text-slate-700">{opt.label}</div>
                  <div className="text-xs text-slate-400 mt-1">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="text-lg font-semibold text-slate-700 mb-1">Bütçe Aralığı</h2>
            <p className="text-slate-400 text-sm mb-6">Tipik seyahat bütçeni belirt (TL)</p>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Minimum Bütçe: <span className="text-blue-600 font-bold">{profile.budgetRange.min.toLocaleString()} TL</span>
                </label>
                <input
                  type="range"
                  min="500"
                  max="50000"
                  step="500"
                  value={profile.budgetRange.min}
                  onChange={(e) =>
                    setProfile({ ...profile, budgetRange: { ...profile.budgetRange, min: +e.target.value } })
                  }
                  className="w-full accent-blue-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Maksimum Bütçe: <span className="text-blue-600 font-bold">{profile.budgetRange.max.toLocaleString()} TL</span>
                </label>
                <input
                  type="range"
                  min="500"
                  max="100000"
                  step="500"
                  value={profile.budgetRange.max}
                  onChange={(e) =>
                    setProfile({ ...profile, budgetRange: { ...profile.budgetRange, max: +e.target.value } })
                  }
                  className="w-full accent-blue-600"
                />
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-lg font-semibold text-slate-700 mb-4">Seyahat Stili</h2>
              <div className="flex gap-3">
                {[
                  { id: 'budget', label: 'Ekonomik', desc: 'Tasarruflu seyahat' },
                  { id: 'balanced', label: 'Dengeli', desc: 'Konfor & fiyat dengesi' },
                  { id: 'luxury', label: 'Lüks', desc: 'En iyi deneyim' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setProfile({ ...profile, travelStyle: opt.id })}
                    className={`flex-1 p-4 rounded-xl border-2 text-left transition-all ${
                      profile.travelStyle === opt.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-medium text-sm text-slate-700">{opt.label}</div>
                    <div className="text-xs text-slate-400 mt-1">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between mt-8">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-6 py-2.5 border border-slate-300 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Geri
            </button>
          ) : (
            <div />
          )}
          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={step === 1 && profile.interests.length < 2}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-40 transition-colors"
            >
              Devam
            </button>
          ) : (
            <button
              onClick={handleFinish}
              disabled={loading}
              className="px-6 py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Kaydediliyor...' : 'Tamamla'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
