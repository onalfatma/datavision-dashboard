import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Banknote, Globe2, HeartPulse, MapPinned, Wifi } from 'lucide-react'
import { fetchComparisonData, indicators } from '../api/worldBankApi'
import { formatCurrency, formatPercent } from '../utils/formatters'

// Harita görünümünde gösterilecek örnek ülkeler.
// position değeri, ülkenin harita benzeri alan üzerinde yaklaşık konumunu belirler.
const mapCountries = [
  {
    code: 'TUR',
    name: 'Türkiye',
    region: 'Avrupa / Asya',
    position: 'left-[54%] top-[42%]',
  },
  {
    code: 'USA',
    name: 'Amerika',
    region: 'Kuzey Amerika',
    position: 'left-[20%] top-[38%]',
  },
  {
    code: 'BRA',
    name: 'Brezilya',
    region: 'Güney Amerika',
    position: 'left-[34%] top-[68%]',
  },
  {
    code: 'DEU',
    name: 'Almanya',
    region: 'Avrupa',
    position: 'left-[49%] top-[34%]',
  },
  {
    code: 'ZAF',
    name: 'Güney Afrika',
    region: 'Afrika',
    position: 'left-[53%] top-[76%]',
  },
  {
    code: 'IND',
    name: 'Hindistan',
    region: 'Asya',
    position: 'left-[67%] top-[52%]',
  },
  {
    code: 'CHN',
    name: 'Çin',
    region: 'Asya',
    position: 'left-[74%] top-[42%]',
  },
  {
    code: 'JPN',
    name: 'Japonya',
    region: 'Asya Pasifik',
    position: 'left-[84%] top-[41%]',
  },
  {
    code: 'AUS',
    name: 'Avustralya',
    region: 'Okyanusya',
    position: 'left-[82%] top-[72%]',
  },
]

// Kullanıcının harita üzerinde seçebileceği göstergeler.
// Her gösterge World Bank API kodu ile ilişkilendirilmiştir.
const metricOptions = [
  {
    key: 'gdp',
    label: 'Toplam GSYH',
    code: indicators.gdp.code,
    icon: Banknote,
  },
  {
    key: 'internet',
    label: 'İnternet Erişimi',
    code: indicators.internet.code,
    icon: Wifi,
  },
  {
    key: 'lifeExpectancy',
    label: 'Yaşam Süresi',
    code: indicators.lifeExpectancy.code,
    icon: HeartPulse,
  },
]

// API'den gelen sayısal değeri seçili göstergeye göre okunabilir formata çevirir.
function formatMapValue(value, metricKey) {
  if (value === null || value === undefined) return 'Veri yok'

  if (metricKey === 'gdp') return formatCurrency(value)
  if (metricKey === 'internet') return formatPercent(value)
  if (metricKey === 'lifeExpectancy') return `${Number(value).toFixed(1)} yıl`

  return String(value)
}

// Haritadaki noktaların rengini seçili göstergenin seviyesine göre belirler.
// Örneğin internet kullanımı yüksekse yeşil, düşükse kırmızımsı görünür.
function getIntensityClass(value, metricKey) {
  if (!value) return 'bg-slate-500 shadow-slate-500/20'

  if (metricKey === 'gdp') {
    if (value > 10_000_000_000_000) return 'bg-emerald-300 shadow-emerald-300/40'
    if (value > 1_000_000_000_000) return 'bg-cyan-300 shadow-cyan-300/40'
    return 'bg-amber-300 shadow-amber-300/40'
  }

  if (metricKey === 'internet') {
    if (value >= 80) return 'bg-emerald-300 shadow-emerald-300/40'
    if (value >= 50) return 'bg-cyan-300 shadow-cyan-300/40'
    return 'bg-rose-300 shadow-rose-300/40'
  }

  if (metricKey === 'lifeExpectancy') {
    if (value >= 78) return 'bg-emerald-300 shadow-emerald-300/40'
    if (value >= 70) return 'bg-cyan-300 shadow-cyan-300/40'
    return 'bg-amber-300 shadow-amber-300/40'
  }

  return 'bg-cyan-300 shadow-cyan-300/40'
}

function WorldMapView() {
  // Haritada seçili gösterge, gelen API verileri, yüklenme ve hata durumları tutulur.
  const [selectedMetric, setSelectedMetric] = useState('internet')
  const [mapData, setMapData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Seçili göstergenin detay bilgisi bulunur.
  const activeMetric =
    metricOptions.find((metric) => metric.key === selectedMetric) ||
    metricOptions[0]

  const ActiveIcon = activeMetric.icon

  // Gösterge değiştiğinde harita verileri World Bank API'den yeniden çekilir.
  useEffect(() => {
    async function loadMapData() {
      try {
        setLoading(true)
        setError('')

        const apiData = await fetchComparisonData(mapCountries, activeMetric.code)

        // API'den gelen veriler harita üzerindeki konum, bölge ve görsel sınıflarla birleştirilir.
        const formattedData = apiData.map((item) => {
          const countryMeta = mapCountries.find(
            (country) => country.code === item.code,
          )

          return {
            ...item,
            region: countryMeta?.region || 'Bilinmiyor',
            position: countryMeta?.position || 'left-1/2 top-1/2',
            displayValue: formatMapValue(item.value, selectedMetric),
            intensityClass: getIntensityClass(item.value, selectedMetric),
          }
        })

        setMapData(formattedData)
      } catch (err) {
        setError('Dünya haritası verileri alınırken bir sorun oluştu.')
      } finally {
        setLoading(false)
      }
    }

    loadMapData()
  }, [selectedMetric, activeMetric.code])

  return (
    <>
      <Helmet>
        <title>Dünya Haritası | DataVision</title>
        <meta
          name="description"
          content="World Bank API verileriyle ülkelerin küresel kalkınma göstergelerini dünya haritası görünümünde inceleyin."
        />
      </Helmet>

      <div className="space-y-6">
        <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-slate-950/40">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">
                Dünya Haritası
              </p>

              <h1 className="mt-4 text-4xl font-bold text-white">
                Global Kalkınma Haritası
              </h1>

              <p className="mt-3 max-w-3xl text-slate-400">
                Bu ekranda ülkelerin GSYH, internet erişimi ve yaşam süresi
                göstergeleri World Bank API üzerinden çekilerek harita benzeri
                global görünümde sunulur.
              </p>
            </div>

            <select
              value={selectedMetric}
              onChange={(event) => setSelectedMetric(event.target.value)}
              className="rounded-2xl border border-cyan-400/20 bg-slate-950 px-4 py-3 text-sm font-semibold text-white outline-none focus:border-cyan-400/50"
            >
              {metricOptions.map((metric) => (
                <option key={metric.key} value={metric.key}>
                  {metric.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative mt-5 flex flex-wrap gap-3">
            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold text-cyan-300">
              Gösterge: {activeMetric.label}
            </span>

            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300">
              Kaynak: World Bank API
            </span>

            <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-xs font-semibold text-violet-300">
              Global görünüm
            </span>
          </div>
        </section>

        {error && (
          <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
          <div className="relative min-h-[520px] overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/60 p-6 shadow-2xl shadow-slate-950/40">
            <div className="absolute inset-0 opacity-40">
              <div className="absolute left-[8%] top-[18%] h-40 w-56 rounded-full border border-cyan-400/20 bg-cyan-400/5 blur-sm" />
              <div className="absolute left-[38%] top-[18%] h-52 w-44 rounded-full border border-violet-400/20 bg-violet-400/5 blur-sm" />
              <div className="absolute left-[58%] top-[25%] h-48 w-72 rounded-full border border-emerald-400/20 bg-emerald-400/5 blur-sm" />
              <div className="absolute left-[25%] top-[56%] h-52 w-32 rounded-full border border-amber-400/20 bg-amber-400/5 blur-sm" />
              <div className="absolute left-[74%] top-[62%] h-36 w-44 rounded-full border border-rose-400/20 bg-rose-400/5 blur-sm" />
            </div>

            <div className="relative z-10 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                <MapPinned className="h-5 w-5" />
              </div>

              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
                  Global Map
                </p>
                <h2 className="text-2xl font-bold text-white">
                  {activeMetric.label} Dağılımı
                </h2>
              </div>
            </div>

            {loading ? (
              <div className="relative z-10 flex h-[420px] items-center justify-center text-slate-400">
                World Bank API verileri yükleniyor...
              </div>
            ) : (
              <div className="relative z-10 mt-8 h-[420px] rounded-[2rem] border border-white/10 bg-white/[0.03]">
                <div className="absolute left-6 top-6 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-xs text-slate-400">
                  Nokta büyüklüğü ve rengi seçili göstergenin göreli seviyesini
                  temsil eder.
                </div>

                {mapData.map((item) => (
                  <div
                    key={item.code}
                    className={`absolute ${item.position} -translate-x-1/2 -translate-y-1/2`}
                  >
                    <div
                      className={`h-5 w-5 rounded-full shadow-lg ring-4 ring-white/10 ${item.intensityClass}`}
                    />
                    <div className="mt-2 whitespace-nowrap rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-xs shadow-xl">
                      <p className="font-semibold text-white">{item.country}</p>
                      <p className="text-cyan-300">{item.displayValue}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/40">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-400/30 bg-violet-400/10 text-violet-300">
                <ActiveIcon className="h-5 w-5" />
              </div>

              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-violet-300">
                  Ülke Listesi
                </p>
                <h2 className="text-xl font-bold text-white">
                  Harita Verileri
                </h2>
              </div>
            </div>

            <div className="space-y-3">
              {mapData.map((item) => (
                <div
                  key={item.code}
                  className="rounded-2xl border border-white/10 bg-slate-950/50 p-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-white">
                        {item.country}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.region} · Veri yılı: {item.year}
                      </p>
                    </div>

                    <p className="text-right text-sm font-bold text-cyan-300">
                      {item.displayValue}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  )
}

export default WorldMapView