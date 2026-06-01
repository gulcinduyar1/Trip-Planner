import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { subscribeToTravelPlan } from '../../services/firestoreService'
import LoadingSpinner from '../common/LoadingSpinner'
import RevisionRequest from './RevisionRequest'

const CATEGORY_COLORS = {
  kültürel: 'bg-purple-100 text-purple-700',
  doğa: 'bg-green-100 text-green-700',
  gastronomi: 'bg-orange-100 text-orange-700',
  eğlence: 'bg-pink-100 text-pink-700',
  default: 'bg-blue-100 text-blue-700',
}

function CategoryBadge({ category }) {
  const key = Object.keys(CATEGORY_COLORS).find((k) => category?.toLowerCase().includes(k)) || 'default'
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_COLORS[key]}`}>
      {category}
    </span>
  )
}

export default function TripPlan() {
  const { planId } = useParams()
  const navigate = useNavigate()
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showRevision, setShowRevision] = useState(false)
  const [activeDay, setActiveDay] = useState(0)

  useEffect(() => {
    const unsub = subscribeToTravelPlan(planId, (data) => {
      setPlan(data)
      setLoading(false)
    })
    return unsub
  }, [planId])

  if (loading) return <LoadingSpinner message="Plan yükleniyor..." />
  if (!plan?.currentPlan) return (
    <div className="text-center py-20 text-slate-400">Plan bulunamadı.</div>
  )

  const { currentPlan: p } = plan

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-start justify-between mb-6">
        <div>
          <button onClick={() => navigate('/dashboard')} className="text-blue-500 text-sm hover:underline mb-2 block">
            ← Planlarıma Dön
          </button>
          <h1 className="text-2xl font-bold text-slate-800">{p.title}</h1>
          <p className="text-slate-500 text-sm mt-1">{p.summary}</p>
        </div>
        <button
          onClick={() => setShowRevision(true)}
          className="ml-4 flex-shrink-0 bg-amber-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-amber-600 transition-colors"
        >
          ✏️ Revize Et
        </button>
      </div>

      {/* Bütçe özeti */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Ulaşım', value: p.budgetBreakdown?.transportation, icon: '✈️' },
          { label: 'Konaklama', value: p.budgetBreakdown?.accommodation, icon: '🏨' },
          { label: 'Yemek', value: p.budgetBreakdown?.food, icon: '🍽️' },
          { label: 'Aktivite', value: p.budgetBreakdown?.activities, icon: '🎯' },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-xl border border-slate-200 p-4 text-center">
            <div className="text-2xl mb-1">{item.icon}</div>
            <div className="text-xs text-slate-400">{item.label}</div>
            <div className="font-bold text-slate-700 text-sm mt-0.5">
              {item.value ? `${item.value.toLocaleString()} TL` : '—'}
            </div>
          </div>
        ))}
      </div>

      {/* Ulaşım & Konaklama */}
      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        {p.transportation && (
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-700 mb-3">✈️ Ulaşım</h3>
            <div className="space-y-1 text-sm text-slate-600">
              <div><span className="text-slate-400">Tür:</span> {p.transportation.type}</div>
              <div><span className="text-slate-400">Süre:</span> {p.transportation.duration}</div>
              <div><span className="text-slate-400">Detay:</span> {p.transportation.details}</div>
              <div className="font-medium text-blue-600 mt-2">
                {p.transportation.estimatedCost?.toLocaleString()} TL
              </div>
            </div>
          </div>
        )}
        {p.accommodation && (
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-700 mb-3">🏨 Konaklama</h3>
            <div className="space-y-1 text-sm text-slate-600">
              <div><span className="text-slate-400">Tesis:</span> {p.accommodation.name}</div>
              <div><span className="text-slate-400">Tür:</span> {p.accommodation.type}</div>
              <div><span className="text-slate-400">Bölge:</span> {p.accommodation.area}</div>
              <div><span className="text-slate-400">Gecelik:</span> {p.accommodation.pricePerNight?.toLocaleString()} TL</div>
              <div className="font-medium text-blue-600 mt-2">
                Toplam: {p.accommodation.totalCost?.toLocaleString()} TL
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Günlük Planlar */}
      {p.dailyPlans && p.dailyPlans.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-8">
          <div className="border-b border-slate-200 flex overflow-x-auto">
            {p.dailyPlans.map((day, i) => (
              <button
                key={i}
                onClick={() => setActiveDay(i)}
                className={`flex-shrink-0 px-5 py-3 text-sm font-medium transition-colors ${
                  activeDay === i
                    ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                Gün {day.day}
              </button>
            ))}
          </div>
          <div className="p-6">
            {(() => {
              const day = p.dailyPlans[activeDay]
              return (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-800">{day.title}</h3>
                    <div className="text-sm text-slate-400">{day.date}</div>
                  </div>
                  <div className="space-y-3 mb-6">
                    {day.activities?.map((act, j) => (
                      <div key={j} className="flex gap-3 p-3 bg-slate-50 rounded-lg">
                        <div className="text-sm font-mono text-slate-400 w-12 flex-shrink-0 pt-0.5">
                          {act.time}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-sm text-slate-700">{act.name}</span>
                            {act.category && <CategoryBadge category={act.category} />}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{act.description}</p>
                          <div className="flex items-center gap-3 mt-1">
                            {act.location && (
                              <span className="text-xs text-slate-400">📍 {act.location}</span>
                            )}
                            {act.estimatedCost > 0 && (
                              <span className="text-xs text-green-600 font-medium">
                                ~{act.estimatedCost.toLocaleString()} TL
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {day.meals && day.meals.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-slate-600 mb-2">Yemek Önerileri</h4>
                      <div className="flex gap-3 flex-wrap">
                        {day.meals.map((meal, k) => (
                          <div key={k} className="bg-orange-50 border border-orange-100 rounded-lg px-4 py-2 text-sm">
                            <span className="font-medium text-orange-700 capitalize">{meal.type}</span>
                            <span className="text-slate-500 ml-2">{meal.suggestion}</span>
                            {meal.estimatedCost > 0 && (
                              <span className="text-orange-500 ml-2">~{meal.estimatedCost.toLocaleString()} TL</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="mt-4 pt-4 border-t border-slate-100 text-right">
                    <span className="text-sm text-slate-400">Günlük bütçe: </span>
                    <span className="font-semibold text-slate-700">{day.dailyBudget?.toLocaleString()} TL</span>
                  </div>
                </div>
              )
            })()}
          </div>
        </div>
      )}

      {/* İpuçları */}
      {p.tips && p.tips.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
          <h3 className="font-semibold text-amber-800 mb-3">💡 Seyahat İpuçları</h3>
          <ul className="space-y-1">
            {p.tips.map((tip, i) => (
              <li key={i} className="text-sm text-amber-700 flex gap-2">
                <span className="text-amber-400">•</span> {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {showRevision && (
        <RevisionRequest
          planId={planId}
          currentPlan={p}
          onClose={() => setShowRevision(false)}
        />
      )}
    </div>
  )
}
