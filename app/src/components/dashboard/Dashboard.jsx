import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { subscribeToUserPlans } from '../../services/firestoreService'
import LoadingSpinner from '../common/LoadingSpinner'

function PlanCard({ plan }) {
  const { criteria, currentPlan, createdAt, status } = plan
  const dateStr = createdAt?.toDate
    ? createdAt.toDate().toLocaleDateString('tr-TR')
    : 'Bilinmiyor'

  return (
    <Link
      to={`/trip/${plan.id}`}
      className="bg-white rounded-xl border border-slate-200 p-5 hover:border-blue-300 hover:shadow-md transition-all block"
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-slate-800 text-sm leading-tight">
          {currentPlan?.title || `${criteria?.from} → ${criteria?.to}`}
        </h3>
        <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ml-2 ${
          status === 'finalized' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
        }`}>
          {status === 'finalized' ? 'Hazır' : 'Taslak'}
        </span>
      </div>
      <div className="flex items-center gap-3 text-xs text-slate-400 mb-3">
        <span>📍 {criteria?.from} → {criteria?.to}</span>
      </div>
      {criteria?.startDate && (
        <div className="text-xs text-slate-400 mb-3">
          📅 {criteria.startDate} – {criteria.endDate}
        </div>
      )}
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400">Oluşturuldu: {dateStr}</span>
        {criteria?.budget && (
          <span className="text-xs font-medium text-blue-600">
            💰 {Number(criteria.budget).toLocaleString()} TL
          </span>
        )}
      </div>
    </Link>
  )
}

export default function Dashboard() {
  const { currentUser, userProfile } = useAuth()
  const navigate = useNavigate()
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!currentUser) return
    const unsub = subscribeToUserPlans(currentUser.uid, (data) => {
      setPlans(data)
      setLoading(false)
    })
    return unsub
  }, [currentUser])

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Merhaba, {currentUser?.displayName?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">Seyahat planlarınız</p>
        </div>
        <Link
          to="/trip/new"
          className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          + Yeni Plan
        </Link>
      </div>

      {!userProfile?.profileComplete && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-center justify-between">
          <div>
            <p className="font-medium text-amber-800 text-sm">Profiliniz tamamlanmamış</p>
            <p className="text-amber-600 text-xs mt-0.5">Daha iyi öneriler için tercihlerinizi ekleyin</p>
          </div>
          <Link
            to="/profile/setup"
            className="text-sm font-medium text-amber-700 bg-amber-100 px-4 py-1.5 rounded-lg hover:bg-amber-200 transition-colors"
          >
            Tamamla
          </Link>
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : plans.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🗺️</div>
          <h2 className="text-lg font-semibold text-slate-700 mb-2">Henüz plan yok</h2>
          <p className="text-slate-400 text-sm mb-6">İlk seyahat planınızı oluşturun</p>
          <Link
            to="/trip/new"
            className="bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors inline-block"
          >
            🤖 AI ile Plan Oluştur
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>
      )}
    </div>
  )
}
