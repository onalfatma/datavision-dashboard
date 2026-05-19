import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import WorldMapView from './pages/WorldMapView'
import CountryCompare from './pages/CountryCompare'
import RegionalAnalysis from './pages/RegionalAnalysis'
import DataTablePage from './pages/DataTablePage'
import ResearchNotes from './pages/ResearchNotes'
import DataSources from './pages/DataSources'

// Ana uygulama yapısı: sidebar, header ve sayfa yönlendirmelerini içerir.
// React Router kullanılarak her menü için ayrı bir sayfa route'u tanımlanmıştır.
function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <div className="flex min-h-screen">
          {/* Sol menü alanı: kullanıcı sayfalar arasında geçiş yapar. */}
          <Sidebar />

          <main className="flex-1 overflow-x-hidden">
            {/* Üst başlık ve global arama alanı. */}
            <Header />

            <section className="px-6 py-6 lg:px-8">
              <Routes>
                {/* Kullanıcı ana adrese gelirse otomatik olarak Dashboard sayfasına yönlendirilir. */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />

                {/* Dashboard: temel stat card, grafik ve karar destek ekranı. */}
                <Route path="/dashboard" element={<Dashboard />} />

                {/* Dünya Haritası: global kalkınma göstergelerini harita benzeri görünümde sunar. */}
                <Route path="/world-map" element={<WorldMapView />} />

                {/* Ülke Karşılaştırma: seçilen ülkeleri aynı gösterge üzerinden karşılaştırır. */}
                <Route path="/compare" element={<CountryCompare />} />

                {/* Bölgesel Analiz: Chart.js radar ve bar grafiklerle bölgesel rapor sunar. */}
                <Route path="/regional-analysis" element={<RegionalAnalysis />} />

                {/* Veri Tablosu: API verilerini tablo, arama ve CRUD yapısıyla sunar. */}
                <Route path="/table" element={<DataTablePage />} />

                {/* Araştırmacı Notları: localStorage tabanlı not ekleme/düzenleme/silme alanı. */}
                <Route path="/notes" element={<ResearchNotes />} />

                {/* Veri Kaynakları: kullanılan API kodlarını ve veri kaynaklarını açıklar. */}
                <Route path="/sources" element={<DataSources />} />
              </Routes>
            </section>
          </main>
        </div>
      </div>
    </BrowserRouter>
  )
}

export default App