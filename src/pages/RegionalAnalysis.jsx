import { useEffect, useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import {
  Chart as ChartJS,
  RadialLinearScale,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar, Radar } from 'react-chartjs-2'
import { Globe2, Layers3, Radar as RadarIcon } from 'lucide-react'
import { fetchComparisonData, indicators } from '../api/worldBankApi'

// Chart.js grafiklerinin çalışması için gerekli ölçek ve elemanlar burada kayıt edilir.
// Radar ve bar grafik kullanacağımız için ilgili Chart.js modülleri register edilir.
ChartJS.register(
  RadialLinearScale,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
  Legend,
)

// Bölgesel analizde kullanılacak bölgeler ve bu bölgelere ait örnek ülkeler.
// Her bölge içinde birkaç ülke seçilerek bölgesel ortalama hesaplanır.
const regions = [
  {
    name: 'Avrupa',
    countries: [
      { code: 'DEU', name: 'Almanya' },
      { code: 'FRA', name: 'Fransa' },
      { code: 'ITA', name: 'İtalya' },
      { code: 'GBR', name: 'Birleşik Krallık' },
    ],
  },
  {
    name: 'Kuzey Amerika',
    countries: [
      { code: 'USA', name: 'Amerika' },
      { code: 'CAN', name: 'Kanada' },
      { code: 'MEX', name: 'Meksika' },
    ],
  },
  {
    name: 'Asya',
    countries: [
      { code: 'CHN', name: 'Çin' },
      { code: 'JPN', name: 'Japonya' },
      { code: 'IND', name: 'Hindistan' },
      { code: 'KOR', name: 'Güney Kore' },
    ],
  },
  {
    name: 'Güney Amerika',
    countries: [
      { code: 'BRA', name: 'Brezilya' },
      { code: 'ARG', name: 'Arjantin' },
      { code: 'CHL', name: 'Şili' },
    ],
  },
  {
    name: 'Afrika',
    countries: [
      { code: 'ZAF', name: 'Güney Afrika' },
      { code: 'NGA', name: 'Nijerya' },
      { code: 'EGY', name: 'Mısır' },
    ],
  },
]

// Bir sayı listesindeki geçerli değerlerin ortalamasını hesaplar.
// API'den null veya boş değer gelebileceği için önce geçerli değerler filtrelenir.
function average(values) {
  const validValues = values.filter(
    (value) => value !== null && value !== undefined && !Number.isNaN(value),
  )

  if (validValues.length === 0) return 0

  return validValues.reduce((total, value) => total + value, 0) / validValues.length
}

// GSYH çok büyük bir sayı olduğu için 0-100 aralığına normalize edilir.
// Böylece radar grafikte diğer göstergelerle birlikte anlamlı gösterilebilir.
function normalizeGdp(value) {
  if (!value) return 0
  return Math.min(100, Number((value / 30_000_000_000_000) * 100))
}

// Yüzdelik değerleri 0-100 aralığında tutar.
// İnternet kullanımı gibi yüzde verileri için kullanılır.
function normalizePercent(value) {
  if (!value) return 0
  return Math.min(100, Number(value))
}

// Yaşam süresi değerini 0-100 aralığına yaklaştırır.
// 90 yıl üst sınır kabul edilerek karşılaştırılabilir skor üretilir.
function normalizeLife(value) {
  if (!value) return 0
  return Math.min(100, Number((value / 90) * 100))
}

function RegionalAnalysis() {
  // Bölgesel API sonuçları, yüklenme durumu ve hata mesajı state olarak tutulur.
  const [regionalData, setRegionalData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Sayfa açıldığında her bölge için World Bank API'den veriler çekilir.
  useEffect(() => {
    async function loadRegionalData() {
      try {
        setLoading(true)
        setError('')

        // Her bölge için GSYH, internet kullanımı, yaşam süresi ve işsizlik verileri alınır.
        const results = await Promise.all(
          regions.map(async (region) => {
            const [gdpData, internetData, lifeData, unemploymentData] =
              await Promise.all([
                fetchComparisonData(region.countries, indicators.gdp.code),
                fetchComparisonData(region.countries, indicators.internet.code),
                fetchComparisonData(
                  region.countries,
                  indicators.lifeExpectancy.code,
                ),
                fetchComparisonData(
                  region.countries,
                  indicators.unemployment.code,
                ),
              ])

            // Bölgedeki ülkelerin ortalama değerleri hesaplanır.
            const avgGdp = average(gdpData.map((item) => item.value))
            const avgInternet = average(internetData.map((item) => item.value))
            const avgLife = average(lifeData.map((item) => item.value))
            const avgUnemployment = average(
              unemploymentData.map((item) => item.value),
            )

            // Farklı göstergeler ortak bir skor üretmek için normalize edilir.
            return {
              region: region.name,
              gdp: avgGdp,
              internet: avgInternet,
              lifeExpectancy: avgLife,
              unemployment: avgUnemployment,
              score: Math.round(
                average([
                  normalizeGdp(avgGdp),
                  normalizePercent(avgInternet),
                  normalizeLife(avgLife),
                  Math.max(0, 100 - avgUnemployment * 4),
                ]),
              ),
            }
          }),
        )

        setRegionalData(results)
      } catch (err) {
        setError('Bölgesel analiz verileri alınırken bir sorun oluştu.')
      } finally {
        setLoading(false)
      }
    }

    loadRegionalData()
  }, [])

  // Chart.js Radar grafiği için veri yapısı hazırlanır.
  // Radar grafik, bölgelerin genel kalkınma skorunu karşılaştırır.
  const radarData = useMemo(
    () => ({
      labels: regionalData.map((item) => item.region),
      datasets: [
        {
          label: 'Bölgesel Kalkınma Skoru',
          data: regionalData.map((item) => item.score),
          backgroundColor: 'rgba(34, 211, 238, 0.16)',
          borderColor: 'rgba(34, 211, 238, 0.95)',
          pointBackgroundColor: 'rgba(34, 211, 238, 1)',
          borderWidth: 2,
        },
      ],
    }),
    [regionalData],
  )

  // Chart.js Bar grafiği için veri yapısı hazırlanır.
  // Bar grafik, bölgelerin internet kullanımı ve yaşam süresi ortalamalarını gösterir.
  const barData = useMemo(
    () => ({
      labels: regionalData.map((item) => item.region),
      datasets: [
        {
          label: 'İnternet Kullanımı (%)',
          data: regionalData.map((item) => Number(item.internet.toFixed(1))),
          backgroundColor: 'rgba(167, 139, 250, 0.75)',
          borderRadius: 10,
        },
        {
          label: 'Yaşam Süresi (Yıl)',
          data: regionalData.map((item) => Number(item.lifeExpectancy.toFixed(1))),
          backgroundColor: 'rgba(45, 212, 191, 0.75)',
          borderRadius: 10,
        },
      ],
    }),
    [regionalData],
  )

  // Chart.js grafiklerinin koyu tema ile uyumlu görünmesi için ortak ayarlar.
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#cbd5e1',
        },
      },
      tooltip: {
        backgroundColor: '#020617',
        borderColor: 'rgba(255,255,255,0.12)',
        borderWidth: 1,
        titleColor: '#ffffff',
        bodyColor: '#cbd5e1',
      },
    },
    scales: {
      r: {
        angleLines: {
          color: 'rgba(148, 163, 184, 0.18)',
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.18)',
        },
        pointLabels: {
          color: '#cbd5e1',
        },
        ticks: {
          color: '#94a3b8',
          backdropColor: 'transparent',
        },
      },
      x: {
        ticks: {
          color: '#cbd5e1',
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.12)',
        },
      },
      y: {
        ticks: {
          color: '#cbd5e1',
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.12)',
        },
      },
    },
  }

  return (
    <>
      <Helmet>
        <title>Bölgesel Analiz | DataVision</title>
        <meta
          name="description"
          content="World Bank API verileriyle bölgelerin kalkınma göstergelerini radar ve bar grafiklerle analiz edin."
        />
      </Helmet>

      <div className="space-y-6">
        <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-slate-950/40">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />

          <div className="relative">
            <p className="text-sm uppercase tracking-[0.35em] text-violet-300">
              Bölgesel Analiz
            </p>

            <h1 className="mt-4 text-4xl font-bold text-white">
              Bölgesel Kalkınma Raporları
            </h1>

            <p className="mt-3 max-w-3xl text-slate-400">
              Bu ekranda ülkeler bölgelere ayrılarak GSYH, internet kullanımı,
              yaşam süresi ve işsizlik göstergeleri üzerinden analiz edilir.
              Radar ve bar grafikler Chart.js ile oluşturulmuştur.
            </p>
          </div>

          <div className="relative mt-5 flex flex-wrap gap-3">
            <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-xs font-semibold text-violet-300">
              Chart.js Radar
            </span>

            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold text-cyan-300">
              Chart.js Bar
            </span>

            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300">
              Kaynak: World Bank API
            </span>
          </div>
        </section>

        {error && (
          <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {loading ? (
          <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 text-center text-slate-300">
            Bölgesel analiz verileri yükleniyor...
          </section>
        ) : (
          <>
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              {regionalData.map((item) => (
                <div
                  key={item.region}
                  className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 shadow-xl shadow-slate-950/30"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                    <Globe2 className="h-5 w-5" />
                  </div>

                  <p className="text-sm text-slate-400">{item.region}</p>

                  <h2 className="mt-2 text-3xl font-bold text-white">
                    {item.score}
                  </h2>

                  <p className="mt-2 text-xs text-slate-500">
                    Ortalama kalkınma skoru
                  </p>
                </div>
              ))}
            </section>

            <section className="grid gap-6 xl:grid-cols-2">
              <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/40">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-400/30 bg-violet-400/10 text-violet-300">
                    <RadarIcon className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-violet-300">
                      Radar Grafik
                    </p>
                    <h2 className="text-xl font-bold text-white">
                      Bölgesel Kalkınma Skoru
                    </h2>
                  </div>
                </div>

                <div className="h-96">
                  <Radar data={radarData} options={chartOptions} />
                </div>
              </div>

              <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/40">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                    <Layers3 className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
                      Bar Grafik
                    </p>
                    <h2 className="text-xl font-bold text-white">
                      Yaşam Süresi ve İnternet Kullanımı
                    </h2>
                  </div>
                </div>

                <div className="h-96">
                  <Bar data={barData} options={chartOptions} />
                </div>
              </div>
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/40">
              <p className="text-sm uppercase tracking-[0.3em] text-emerald-300">
                Rapor Özeti
              </p>

              <h2 className="mt-2 text-2xl font-bold text-white">
                Bölgesel Değerlendirme
              </h2>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {regionalData.map((item) => (
                  <div
                    key={item.region}
                    className="rounded-2xl border border-white/10 bg-slate-950/50 p-5"
                  >
                    <h3 className="font-semibold text-white">{item.region}</h3>

                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      Ortalama internet kullanımı %{item.internet.toFixed(1)},
                      ortalama yaşam süresi {item.lifeExpectancy.toFixed(1)} yıl
                      ve ortalama işsizlik oranı %{item.unemployment.toFixed(1)}
                      olarak hesaplanmıştır.
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </>
  )
}

export default RegionalAnalysis