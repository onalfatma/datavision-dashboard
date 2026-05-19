import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Activity, Search, Sparkles } from 'lucide-react'

// Üst alan: proje başlığı, çalışan global arama kutusu ve canlı veri vurgusunu içerir.
function Header() {
  // Kullanıcının üst arama kutusuna yazdığı değeri tutar.
  const [searchValue, setSearchValue] = useState('')

  // Sayfalar arasında yönlendirme yapmak için React Router navigate fonksiyonu kullanılır.
  const navigate = useNavigate()

  // Arama formu gönderildiğinde çalışır.
  // Girilen kelime, Veri Tablosu sayfasına search parametresi olarak gönderilir.
  function handleSearchSubmit(event) {
    event.preventDefault()

    const query = searchValue.trim()

    if (!query) return

    navigate(`/table?search=${encodeURIComponent(query)}`)
  }

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/80 px-6 py-4 backdrop-blur-xl lg:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-cyan-300">
            <Sparkles className="h-4 w-4" />
            World Bank API Dashboard
          </div>

          <h2 className="mt-2 text-2xl font-bold text-white">
            Küresel Kalkınma ve Refah İzleme Paneli
          </h2>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-400 transition focus-within:border-cyan-400/50 focus-within:bg-white/[0.08]"
          >
            <Search className="h-4 w-4" />

            <input
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Ülke, yıl, gösterge veya değer ara..."
              className="w-72 bg-transparent text-sm text-white outline-none placeholder:text-slate-400"
            />
          </form>

          <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
            <Activity className="h-4 w-4" />
            API Aktif
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header