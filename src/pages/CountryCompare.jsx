import { useEffect, useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BarChart3, Globe2, Plus, X } from 'lucide-react'
import {
  fetchComparisonData,
  fetchCountries,
  indicators,
} from '../api/worldBankApi'
import {
  formatCurrency,
  formatExchangeRate,
  formatPercent,
} from '../utils/formatters'

// API ülke listesi geç gelirse başlangıçta gösterilecek varsayılan ülkeler.
const fallbackCountries = [
  { code: 'TUR', name: 'Türkiye' },
  { code: 'DEU', name: 'Almanya' },
  { code: 'USA', name: 'Amerika' },
  { code: 'JPN', name: 'Japonya' },
  { code: 'GBR', name: 'Birleşik Krallık' },
]

// Ülke karşılaştırma sayfasında seçilen ülkeleri ve göstergeyi localStorage'da saklamak için kullanılan anahtarlar.
const compareStorageKeys = {
  countries: 'datavision-compare-countries',
  indicator: 'datavision-compare-indicator',
}

// Karşılaştırma sayfasında seçilebilen World Bank API göstergeleri.
const comparisonIndicators = [
  {
    key: 'gdp',
    label: 'Toplam GSYH',
    code: indicators.gdp.code,
  },
  {
    key: 'inflation',
    label: 'Enflasyon',
    code: indicators.inflation.code,
  },
  {
    key: 'exchangeRate',
    label: 'Kur',
    code: indicators.exchangeRate.code,
  },
  {
    key: 'unemployment',
    label: 'İşsizlik',
    code: indicators.unemployment.code,
  },
  {
    key: 'internet',
    label: 'İnternet Kullanımı',
    code: indicators.internet.code,
  },
]

// Sayfa açılırken son seçilen göstergeyi localStorage'dan alır.
function getInitialIndicator() {
  return localStorage.getItem(compareStorageKeys.indicator) || 'gdp'
}

// Sayfa açılırken daha önce seçilmiş ülke kodlarını localStorage'dan okur.
// JSON okuma hatası olursa boş liste döndürülür.
function getSavedCountryCodes() {
  try {
    const saved = localStorage.getItem(compareStorageKeys.countries)
    return saved ? JSON.parse(saved) : []
  } catch (error) {
    console.error('Karşılaştırma ülkeleri okunamadı:', error)
    return []
  }
}

// API'den gelen sayısal değeri seçilen göstergeye göre okunabilir formata dönüştürür.
function formatComparisonValue(value, indicatorKey) {
  if (value === null || value === undefined) return 'Veri yok'

  if (indicatorKey === 'gdp') return formatCurrency(value)
  if (indicatorKey === 'exchangeRate') return formatExchangeRate(value)

  if (
    indicatorKey === 'inflation' ||
    indicatorKey === 'unemployment' ||
    indicatorKey === 'internet'
  ) {
    return formatPercent(value)
  }

  return String(value)
}

// Grafik üzerinde çok büyük değerleri okunabilir hale getirmek için normalize eder.
// Özellikle GSYH verisi trilyon seviyesinde olduğu için grafikte sadeleştirilir.
function normalizeChartValue(value, indicatorKey) {
  if (!value) return 0

  if (indicatorKey === 'gdp') {
    return Number((value / 1_000_000_000_000).toFixed(2))
  }

  return Number(Number(value).toFixed(2))
}

function CountryCompare() {
  // Ülke listesi, seçili ülkeler, seçili gösterge ve API sonuçları için state tanımlamaları.
  const [countries, setCountries] = useState(fallbackCountries)
  const [selectedCountries, setSelectedCountries] = useState(fallbackCountries)
  const [countryToAdd, setCountryToAdd] = useState('FRA')
  const [selectedIndicator, setSelectedIndicator] = useState(getInitialIndicator)
  const [comparisonData, setComparisonData] = useState([])
  const [loading, setLoading] = useState(true)
  const [countryLoading, setCountryLoading] = useState(true)
  const [error, setError] = useState('')

  // Seçili göstergenin etiket ve API kodu bilgisi bulunur.
  const activeIndicator =
    comparisonIndicators.find((item) => item.key === selectedIndicator) ||
    comparisonIndicators[0]

  // Seçili olmayan ülkeler hesaplanır.
  // Böylece kullanıcı aynı ülkeyi tekrar tekrar ekleyemez.
  const availableCountries = useMemo(() => {
    const selectedCodes = selectedCountries.map((country) => country.code)

    return countries.filter((country) => !selectedCodes.includes(country.code))
  }, [countries, selectedCountries])

  // Sayfa açıldığında World Bank API'den ülke listesi alınır.
  // Daha önce localStorage'da kayıtlı ülkeler varsa onlar geri yüklenir.
  useEffect(() => {
    async function loadCountries() {
      try {
        setCountryLoading(true)

        const apiCountries = await fetchCountries()

        if (apiCountries.length > 0) {
          setCountries(apiCountries)

          const savedCountryCodes = getSavedCountryCodes()

          const defaultCodes =
            savedCountryCodes.length > 0
              ? savedCountryCodes
              : ['TUR', 'DEU', 'USA', 'JPN', 'GBR']

          const defaultCountries = apiCountries.filter((country) =>
            defaultCodes.includes(country.code),
          )

          if (defaultCountries.length > 0) {
            setSelectedCountries(defaultCountries)
          }

          const firstAvailable = apiCountries.find(
            (country) => !defaultCodes.includes(country.code),
          )

          if (firstAvailable) {
            setCountryToAdd(firstAvailable.code)
          }
        }
      } catch (err) {
        console.error('Ülke listesi alınamadı:', err)
      } finally {
        setCountryLoading(false)
      }
    }

    loadCountries()
  }, [])

  // Seçilen gösterge localStorage'a kaydedilir.
  useEffect(() => {
    localStorage.setItem(compareStorageKeys.indicator, selectedIndicator)
  }, [selectedIndicator])

  // Seçilen ülkelerin kodları localStorage'a kaydedilir.
  // Sayfa yenilense bile ülke karşılaştırma listesi korunur.
  useEffect(() => {
    const selectedCodes = selectedCountries.map((country) => country.code)

    localStorage.setItem(
      compareStorageKeys.countries,
      JSON.stringify(selectedCodes),
    )
  }, [selectedCountries])

  // Seçilen gösterge veya ülke listesi değiştiğinde API'den karşılaştırma verileri yeniden çekilir.
  useEffect(() => {
    async function loadComparisonData() {
      try {
        setLoading(true)
        setError('')

        const apiData = await fetchComparisonData(
          selectedCountries,
          activeIndicator.code,
        )

        const formattedData = apiData.map((item) => ({
          ...item,
          chartValue: normalizeChartValue(item.value, selectedIndicator),
          displayValue: formatComparisonValue(item.value, selectedIndicator),
        }))

        setComparisonData(formattedData)
      } catch (err) {
        setError('Karşılaştırma verileri alınırken bir sorun oluştu.')
      } finally {
        setLoading(false)
      }
    }

    if (selectedCountries.length > 0) {
      loadComparisonData()
    }
  }, [selectedIndicator, activeIndicator.code, selectedCountries])

  // Seçilen ülkeyi karşılaştırma listesine ekler.
  function handleAddCountry() {
    const country = countries.find((item) => item.code === countryToAdd)

    if (!country) return

    const alreadyExists = selectedCountries.some(
      (selectedCountry) => selectedCountry.code === country.code,
    )

    if (alreadyExists) return

    const updatedCountries = [...selectedCountries, country]
    setSelectedCountries(updatedCountries)

    const updatedCodes = updatedCountries.map((item) => item.code)

    const nextAvailable = countries.find(
      (item) => !updatedCodes.includes(item.code),
    )

    if (nextAvailable) {
      setCountryToAdd(nextAvailable.code)
    }
  }

  // Kullanıcının seçili ülkelerden birini kaldırmasını sağlar.
  // En az bir ülke kalması için son ülkenin silinmesine izin verilmez.
  function handleRemoveCountry(countryCode) {
    if (selectedCountries.length <= 1) return

    setSelectedCountries(
      selectedCountries.filter((country) => country.code !== countryCode),
    )
  }

  return (
    <>
      <Helmet>
        <title>Ülke Karşılaştırma | DataVision</title>
        <meta
          name="description"
          content="Ülkelerin ekonomik, sosyal ve dijital kalkınma göstergelerini World Bank API verileriyle karşılaştırın."
        />
      </Helmet>

      <div className="space-y-6">
        <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-slate-950/40">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />

          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-violet-300">
                Karşılaştırma
              </p>

              <h1 className="mt-4 text-4xl font-bold text-white">
                Ülke Karşılaştırma Modülü
              </h1>

              <p className="mt-3 max-w-3xl text-slate-400">
                Bu ekranda seçilen ülkeler ve göstergeler World Bank API
                verileriyle karşılaştırılır. Ülke listesi API’den dinamik olarak
                alınır.
              </p>
            </div>

            <select
              value={selectedIndicator}
              onChange={(event) => setSelectedIndicator(event.target.value)}
              className="rounded-2xl border border-violet-400/20 bg-slate-950 px-4 py-3 text-sm font-semibold text-white outline-none focus:border-violet-400/50"
            >
              {comparisonIndicators.map((indicator) => (
                <option key={indicator.key} value={indicator.key}>
                  {indicator.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative mt-5 flex flex-wrap gap-3">
            <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-xs font-semibold text-violet-300">
              Gösterge: {activeIndicator.label}
            </span>

            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300">
              Kaynak: World Bank API
            </span>
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/40">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
                Ülke Seçimi
              </p>

              <h2 className="mt-2 text-2xl font-bold text-white">
                Karşılaştırmaya Ülke Ekle
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <select
                value={countryToAdd}
                onChange={(event) => setCountryToAdd(event.target.value)}
                disabled={countryLoading || availableCountries.length === 0}
                className="rounded-2xl border border-cyan-400/20 bg-slate-950 px-4 py-3 text-sm font-semibold text-white outline-none focus:border-cyan-400/50"
              >
                {availableCountries.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleAddCountry}
                disabled={countryLoading || availableCountries.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                Ülke Ekle
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            {selectedCountries.map((country) => (
              <button
                key={country.code}
                type="button"
                onClick={() => handleRemoveCountry(country.code)}
                className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-xs font-semibold text-violet-300 transition hover:border-rose-400/30 hover:bg-rose-400/10 hover:text-rose-300"
              >
                {country.name}
                <X className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        <section className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/40">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-400/30 bg-violet-400/10 text-violet-300">
                <BarChart3 className="h-5 w-5" />
              </div>

              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-violet-300">
                  Dinamik Grafik
                </p>
                <h2 className="text-2xl font-bold text-white">
                  {activeIndicator.label} Karşılaştırması
                </h2>
              </div>
            </div>

            {loading ? (
              <div className="flex h-80 items-center justify-center text-slate-400">
                API verileri yükleniyor...
              </div>
            ) : (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={comparisonData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="country" stroke="#94a3b8" />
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
                      dataKey="chartValue"
                      name={activeIndicator.label}
                      fill="#a78bfa"
                      radius={[10, 10, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/40">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                <Globe2 className="h-5 w-5" />
              </div>

              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
                  Liste
                </p>
                <h2 className="text-xl font-bold text-white">
                  Ülke Sonuçları
                </h2>
              </div>
            </div>

            <div className="space-y-3">
              {comparisonData.map((item) => (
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
                        Veri yılı: {item.year}
                      </p>
                    </div>

                    <p className="text-right text-lg font-bold text-cyan-300">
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

export default CountryCompare