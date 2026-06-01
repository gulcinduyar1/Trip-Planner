import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function Navbar() {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="bg-white border-b border-slate-200 px-6 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2 text-blue-600 font-bold text-xl">
          ✈️ TripPlanner
        </Link>
        {currentUser && (
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className="text-slate-600 hover:text-blue-600 text-sm font-medium transition-colors"
            >
              Planlarım
            </Link>
            <Link
              to="/trip/new"
              className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              + Yeni Plan
            </Link>
            <div className="flex items-center gap-2">
              <span className="text-slate-500 text-sm">{currentUser.displayName || currentUser.email}</span>
              <button
                onClick={handleLogout}
                className="text-slate-400 hover:text-red-500 text-sm transition-colors"
              >
                Çıkış
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
