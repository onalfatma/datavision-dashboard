import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  Database,
  FileText,
  Globe2,
  LayoutDashboard,
  LineChart,
  MapPinned,
  Radar,
} from 'lucide-react'

// Sidebar içinde gösterilecek menü elemanları.
// Her menü için başlık, route path'i ve ikon bilgisi tanımlanır.
const menuItems = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Dünya Haritası',
    path: '/world-map',
    icon: MapPinned,
  },
  {
    title: 'Ülke Karşılaştırma',
    path: '/compare',
    icon: LineChart,
  },
  {
    title: 'Bölgesel Analiz',
    path: '/regional-analysis',
    icon: Radar,
  },
  {
    title: 'Veri Tablosu',
    path: '/table',
    icon: Database,
  },
  {
    title: 'Araştırmacı Notları',
    path: '/notes',
    icon: FileText,
  },
  {
    title: 'Veri Kaynakları',
    path: '/sources',
    icon: Globe2,
  },
]

// Sol menü: uygulama içindeki ana sayfalara geçiş sağlar.
// NavLink kullanıldığı için aktif sayfa otomatik olarak farklı renkle vurgulanır.
function Sidebar() {
  return (
    <aside className="hidden min-h-screen w-72 border-r border-white/10 bg-slate-950/80 px-5 py-6 backdrop-blur-xl lg:block">
      <div className="mb-10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/10 ring-1 ring-cyan-400/40">
            <BarChart3 className="h-6 w-6 text-cyan-300" />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-wide text-white">
              DataVision
            </h1>
            <p className="text-xs text-slate-400">Global Insight Panel</p>
          </div>
        </div>
      </div>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                [
                  'group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-cyan-400/10 text-cyan-200 ring-1 ring-cyan-400/30 shadow-lg shadow-cyan-950/30'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white',
                ].join(' ')
              }
            >
              <Icon className="h-5 w-5" />
              <span>{item.title}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-10 rounded-3xl border border-violet-400/20 bg-violet-400/10 p-4">
        <p className="text-xs uppercase tracking-[0.25em] text-violet-300">
          API Status
        </p>
        <p className="mt-2 text-sm font-semibold text-white">World Bank API</p>
        <p className="mt-1 text-xs text-slate-400">
          Dinamik kalkınma göstergeleri için açık veri kaynağı.
        </p>
      </div>
    </aside>
  )
}

export default Sidebar