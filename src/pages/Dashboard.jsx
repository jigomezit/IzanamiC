import { useNavigate } from 'react-router-dom'

const dashboardCards = [
  {
    id: 1,
    title: 'Inventario',
    description: 'Gestioná tu inventario de cartas Pokémon.',
    emoji: '📦',
    color: 'bg-blue-600',
    route: '/inventario',
  },
  {
    id: 2,
    title: 'Clientes',
    description: 'Listado y gestión de tus clientes.',
    emoji: '👥',
    color: 'bg-green-600',
    route: '/clientes',
  },
  {
    id: 3,
    title: 'Claims',
    description: 'Controlá los claims y estados.',
    emoji: '✉️',
    color: 'bg-yellow-500',
    route: '/claims',
  },
  {
    id: 4,
    title: 'Buscador',
    description: 'Buscá cartas en toda la base de datos.',
    emoji: '🔍',
    color: 'bg-purple-600',
    route: '/buscador',
  },
  {
    id: 5,
    title: 'Estadísticas',
    description: 'Dashboard con estadísticas y ventas.',
    emoji: '📊',
    color: 'bg-pink-600',
    route: '/estadisticas',
  },
  {
    id: 6,
    title: 'Tiendas',
    description: 'Compra cartas a través de Izanami',
    emoji: '🏬',
    color: 'bg-teal-600',
    route: '/tiendas',
  },
  {
    id: 7,
    title: 'Compras',
    description: 'Revisá tus compras y su estado.',
    emoji: '💳',
    color: 'bg-indigo-700',
    route: '/compras',
  },
  {
    id: 8,
    title: 'Compras (Admin)',
    description: 'Panel para gestionar compras como administrador.',
    emoji: '🛒',
    color: 'bg-red-600',
    route: '/compras-admin',
  },
]

export default function Dashboard({ user }) {
  const navigate = useNavigate()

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
    <div className="min-h-screen pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-12">
          👋 ¡Bienvenido a tu Panel de Control!
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {dashboardCards.map((card) => (
            <div
              key={card.id}
              onClick={() => navigate(card.route)}
              className={`${card.color} rounded-2xl shadow-xl p-6 text-white cursor-pointer hover:scale-105 transition-transform duration-200`}
            >
              <div className="text-5xl mb-4">{card.emoji}</div>
              <h2 className="text-2xl font-bold mb-2">{card.title}</h2>
              <p className="text-white/90">{card.description}</p>
            </div>
          ))}
        </div>

        <footer className="text-center text-gray-600 mt-16">
          <p>by Izanami Collectibles • 2025</p>
        </footer>
      </div>
    </div>
  )
}

