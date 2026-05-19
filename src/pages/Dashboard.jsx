import { useEffect, useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import {
  Activity,
  Banknote,
  CircleDollarSign,
  LineChart,
  TrendingUp,
  Users,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart as ReLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import StatCard from '../components/StatCard'
import {
  fetchCountries,
  fetchDashboardData,
  getValueByYear,
} from '../api/worldBankApi'
import {
  formatCompactNumber,
  formatCurrency,
  formatExchangeRate,
  formatPercent,
} from '../utils/formatters'
import { getDecisionAlert } from '../utils/decisionRules'

// API erişilemezse veya ülke listesi geç yüklenirse kullanılacak varsayılan ülkeler.
const fallbackCountries = [
  { code: 'TUR', name: 'Türkiye' },
  { code: 'USA', name: 'Amerika' },
  { code: 'DEU', name: 'Almanya' },
  { code: 'JPN', name: 'Japonya' },
  { code: 'GBR', name: 'Birleşik Krallık' },
]

// Dashboard üzerinde seçilen ülke ve yıl bilgilerini tarayıcıda saklamak için kullanılan anahtarlar.
const dashboardStorageKeys = {
  country: 'datavision-dashboard-country',
  year: 'datavision-dashboard-year',
}

function Dashboard() {
  // Ülke listesi, seçili ülke, seçili yıl ve API verileri için state tanımlamaları.
  const [countries, setCountries] = useState(fallbackCountries)
  const [selectedCountry, setSelectedCountry] = useState(
    localStorage.getItem(dashboardStorageKeys.country) || 'TUR',
  )
  const [selectedYear, setSelectedYear] = useState(
    localStorage.getItem(dashboardStorageKeys.year) || '',
  )
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [countryLoading, setCountryLoading] = useState(true)
  const [error, setError] = useState('')

  // Seçilen ülkenin ekranda gösterilecek adını bulur.
  const selectedCountryName =
    countries.find((country) => country.code === selectedCountry)?.name ||
    'Türkiye'

  // Sayfa açıldığında World Bank API'den ülke listesini çeker.
  useEffect(() => {
    async function loadCountries() {
      try {
        setCountryLoading(true)

        const apiCountries = await fetchCountries()

        if (apiCountries.length > 0) {
          setCountries(apiCountries)
        }
      } catch (err) {
        console.error('Ülke listesi alınamadı:', err)
      } finally {
        setCountryLoading(false)
      }
    }

    loadCountries()
  }, [])

  // Kullanıcının seçtiği ülke localStorage'a kaydedilir.
  // Böylece sayfa yenilenince son seçilen ülke korunur.
  useEffect(() => {
    localStorage.setItem(dashboardStorageKeys.country, selectedCountry)
  }, [selectedCountry])

  // Kullanıcının seçtiği yıl localStorage'a kaydedilir.
  // Böylece sayfa yenilenince son seçilen yıl korunur.
  useEffect(() => {
    if (selectedYear) {
      localStorage.setItem(dashboardStorageKeys.year, selectedYear)
    }
  }, [selectedYear])

  // Seçilen ülke değiştiğinde Dashboard verileri World Bank API'den yeniden çekilir.
  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true)
        setError('')

        const data = await fetchDashboardData(selectedCountry)
        setDashboardData(data)

        // API'den gelen veriler içinde en güncel dolu yıl bulunur.
        const latestYear =
          data?.gdp?.date ||
          data?.inflation?.date ||
          data?.exchangeRate?.date ||
          data?.unemployment?.date ||
          data?.internet?.date ||
          ''

        const savedYear = localStorage.getItem(dashboardStorageKeys.year)

        // Seçili yılın yeni ülke verisinde gerçekten bulunup bulunmadığı kontrol edilir.
        const yearSet = new Set()

        const seriesList = [
          data?.gdpSeries,
          data?.inflationSeries,
          data?.exchangeRateSeries,
          data?.unemploymentSeries,
          data?.internetSeries,
        ]

        seriesList.forEach((series) => {
          series?.forEach((item) => {
            if (item.date) yearSet.add(item.date)
          })
        })

        // Eğer kayıtlı yıl bu ülkenin verisinde varsa korunur, yoksa en güncel yıl seçilir.
        if (savedYear && yearSet.has(savedYear)) {
          setSelectedYear(savedYear)
        } else {
          setSelectedYear(latestYear)
        }
      } catch (err) {
        setError('World Bank API verileri alınırken bir sorun oluştu.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [selectedCountry])

  // Dashboard'daki yıl seçim kutusunda gösterilecek yıllar hesaplanır.
  const availableYears = useMemo(() => {
    const yearSet = new Set()

    const seriesList = [
      dashboardData?.gdpSeries,
      dashboardData?.inflationSeries,
      dashboardData?.exchangeRateSeries,
      dashboardData?.unemploymentSeries,
      dashboardData?.internetSeries,
    ]

    seriesList.forEach((series) => {
      series?.forEach((item) => {
        if (item.date) yearSet.add(item.date)
      })
    })

    return Array.from(yearSet).sort((a, b) => Number(b) - Number(a))
  }, [dashboardData])

  // Seçilen yıla ait GSYH, enflasyon, kur, işsizlik ve internet verileri bulunur.
  const selectedValues = useMemo(() => {
    if (!dashboardData || !selectedYear) {
      return {
        gdp: null,
        inflation: null,
        exchangeRate: null,
        unemployment: null,
        internet: null,
      }
    }

    return {
      gdp: getValueByYear(dashboardData.gdpSeries, selectedYear),
      inflation: getValueByYear(dashboardData.inflationSeries, selectedYear),
      exchangeRate: getValueByYear(
        dashboardData.exchangeRateSeries,
        selectedYear,
      ),
      unemployment: getValueByYear(
        dashboardData.unemploymentSeries,
        selectedYear,
      ),
      internet: getValueByYear(dashboardData.internetSeries, selectedYear),
    }
  }, [dashboardData, selectedYear])

  // Karar destek sistemi seçili yılın enflasyon, işsizlik ve internet değerlerine göre uyarı üretir.
  const decisionAlert = getDecisionAlert({
    inflation: selectedValues.inflation?.value,
    unemployment: selectedValues.unemployment?.value,
    internet: selectedValues.internet?.value,
  })

  // Dashboard üst kısmında görünen 4 temel stat card burada hazırlanır.
  const statCards = [
    {
      title: 'Toplam GSYH',
      value: loading ? 'Yükleniyor' : formatCurrency(selectedValues.gdp?.value),
      description: 'Seçili yıl ve ülkeye ait toplam ekonomik üretim değeri.',
      icon: Banknote,
      trend: selectedYear || 'API',
      tone: 'cyan',
    },
    {
      title: 'Enflasyon',
      value: loading
        ? 'Yükleniyor'
        : formatPercent(selectedValues.inflation?.value),
      description: 'Seçili yıldaki fiyatlar genel seviyesi değişim oranı.',
      icon: TrendingUp,
      trend: decisionAlert.color === 'amber' ? 'Risk' : 'Normal',
      tone: 'rose',
    },
    {
      title: 'Kur',
      value: loading
        ? 'Yükleniyor'
        : formatExchangeRate(selectedValues.exchangeRate?.value),
      description: 'Seçili yıldaki yerel para biriminin dolar karşılığı.',
      icon: CircleDollarSign,
      trend: selectedYear || 'API',
      tone: 'violet',
    },
    {
      title: 'İşsizlik',
      value: loading
        ? 'Yükleniyor'
        : formatPercent(selectedValues.unemployment?.value),
      description: 'Seçili yıldaki işsizlik oranı.',
      icon: Users,
      trend: decisionAlert.color === 'rose' ? 'Risk' : 'Normal',
      tone: 'amber',
    },
  ]

  // Trend grafiğinde kullanılacak GSYH, enflasyon ve internet verileri hazırlanır.
  const chartData = useMemo(() => {
    const inflationMap = new Map(
      dashboardData?.inflationSeries?.map((item) => [item.date, item.value]) ||
        [],
    )

    const internetMap = new Map(
      dashboardData?.internetSeries?.map((item) => [item.date, item.value]) ||
        [],
    )

    return (
      dashboardData?.gdpSeries?.map((item) => ({
        year: item.date,
        gdp: formatCompactNumber(item.value),
        inflation: inflationMap.get(item.date) || 0,
        internet: internetMap.get(item.date) || 0,
      })) || []
    )
  }, [dashboardData])

  // Seçili yıl skorları bar grafiği için normalize edilmiş değerler.
  const indicatorBars = [
    {
      name: 'GSYH',
      value: selectedValues.gdp?.value ? 88 : 0,
    },
    {
      name: 'Kur',
      value: selectedValues.exchangeRate?.value ? 74 : 0,
    },
    {
      name: 'Dijital',
      value: selectedValues.internet?.value || 0,
    },
    {
      name: 'İşsizlik',
      value: selectedValues.unemployment?.value
        ? Math.max(0, 100 - selectedValues.unemployment.value * 4)
        : 0,
    },
    {
      name: 'Enflasyon',
      value: selectedValues.inflation?.value
        ? Math.max(0, 100 - selectedValues.inflation.value)
        : 0,
    },
  ]

  return (
    <>
      <Helmet>
        <title>Dashboard | DataVision</title>
        <meta
          name="description"
          content="World Bank API verileriyle küresel kalkınma göstergelerini yıllara göre izleyen dashboard sayfası."
        />
      </Helmet>

      <div className="space-y-6">
        <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-slate-950/40">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">
                Intelligence Console
              </p>

              <h1 className="mt-4 max-w-4xl text-4xl font-bold tracking-tight text-white lg:text-5xl">
                Küresel Kalkınma Verilerini Yıllara Göre Analiz Et
              </h1>

              <p className="mt-4 max-w-3xl text-base leading-7 text-slate-400">
                DataVision; World Bank API üzerinden ekonomik, sosyal ve dijital
                kalkınma göstergelerini ülke ve yıl bazlı analiz eden modern bir
                karar destek dashboard sistemidir.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[520px]">
              <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">
                  Ülke
                </p>

                <select
                  value={selectedCountry}
                  onChange={(event) => setSelectedCountry(event.target.value)}
                  className="mt-1 w-full bg-transparent text-lg font-bold text-white outline-none"
                >
                  {countries.map((country) => (
                    <option
                      key={country.code}
                      value={country.code}
                      className="bg-slate-950 text-white"
                    >
                      {country.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-2xl border border-violet-400/20 bg-violet-400/10 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.25em] text-violet-300">
                  Yıl
                </p>

                <select
                  value={selectedYear}
                  onChange={(event) => setSelectedYear(event.target.value)}
                  className="mt-1 w-full bg-transparent text-lg font-bold text-white outline-none"
                >
                  {availableYears.length === 0 ? (
                    <option className="bg-slate-950 text-white">
                      Veri yok
                    </option>
                  ) : (
                    availableYears.map((year) => (
                      <option
                        key={year}
                        value={year}
                        className="bg-slate-950 text-white"
                      >
                        {year}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.25em] text-emerald-300">
                  API
                </p>
                <p className="mt-1 text-lg font-bold text-white">
                  {countryLoading || loading ? 'Yükleniyor' : 'Aktif'}
                </p>
              </div>
            </div>
          </div>

          <div className="relative mt-5 flex flex-wrap gap-3">
            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold text-cyan-300">
              Seçili ülke: {selectedCountryName}
            </span>

            <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-xs font-semibold text-violet-300">
              Seçili yıl: {selectedYear || 'Veri yok'}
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

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => (
            <StatCard key={card.title} {...card} />
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/40">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-violet-300">
                  Yıllık Trend Analizi
                </p>
                <h2 className="mt-2 text-2xl font-bold text-white">
                  GSYH, Enflasyon ve Dijitalleşme Eğilimi
                </h2>
              </div>

              <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-400">
                {selectedCountryName} / Son {chartData.length} yıl
              </div>
            </div>

            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ReLineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="year" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      background: '#020617',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '16px',
                      color: '#fff',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="gdp"
                    name="GSYH Trilyon $"
                    stroke="#22d3ee"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="inflation"
                    name="Enflasyon %"
                    stroke="#fb7185"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="internet"
                    name="İnternet Kullanımı %"
                    stroke="#a78bfa"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </ReLineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/40">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
                  <Activity className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-sm uppercase tracking-[0.25em] text-emerald-300">
                    Karar Destek
                  </p>
                  <h2 className="text-xl font-bold text-white">
                    Risk Değerlendirmesi
                  </h2>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-amber-300">
                  {decisionAlert.level}
                </p>
                <p className="mt-2 text-sm font-semibold text-amber-200">
                  {decisionAlert.title}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  {decisionAlert.message}
                </p>
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/40">
              <div className="mb-5 flex items-center gap-3">
                <LineChart className="h-5 w-5 text-cyan-300" />
                <h2 className="text-xl font-bold text-white">
                  Seçili Yıl Skorları
                </h2>
              </div>

              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={indicatorBars}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{
                        background: '#020617',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '16px',
                        color: '#fff',
                      }}
                    />
                    <Bar
                      dataKey="value"
                      fill="#22d3ee"
                      radius={[10, 10, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}

export default Dashboard