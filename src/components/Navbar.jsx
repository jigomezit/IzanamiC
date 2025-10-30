import { supabase } from '../supabaseClient'
import { useNavigate } from 'react-router-dom'

export default function Navbar({ user }) {
  const navigate = useNavigate()
  
  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const getUserName = () => {
    if (user?.user_metadata?.full_name) {
      return user.user_metadata.full_name
    }
    if (user?.email) {
      return user.email.split('@')[0]
    }
    return 'Usuario'
  }

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center">
              <div className="w-5 h-5 rounded-full bg-yellow-400"></div>
            </div>
            <span className="text-xl font-bold text-gray-800">Izanami Collectibles</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <span className="text-purple-600 font-semibold">
                  {getUserName().charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-gray-700">Hola, {getUserName()}!</span>
              <button
                onClick={handleLogout}
                className="ml-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
              >
                Salir
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}

