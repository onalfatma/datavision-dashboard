import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import DataTable from '../components/DataTable'
import { fetchCountries, fetchTableData } from '../api/worldBankApi'
import {
  formatCurrency,
  formatExchangeRate,
  formatPercent,
} from '../utils/formatters'

// API geç yüklenirse kullanılacak varsayılan ülke listesi.
const fallbackCountries = [
  { code: 'TUR', name: 'Türkiye' },
  { code: 'USA', name: 'Amerika' },
  { code: 'DEU', name: 'Almanya' },
  { code: 'JPN', name: 'Japonya' },
  { code: 'GBR', name: 'Birleşik Krallık' },
]

// Veri tablosunda seçilen ülkenin tarayıcıda saklanması için kullanılan localStorage anahtarı.
const tableStorageKeys = {
  selectedCountry: 'datavision-table-selected-country',
}

// Düzenleme modalı için başlangıç form yapısı.
const emptyForm = {
  country: '',
  indicator: '',
  year: '',
  value: '',
  category: '',
  source: 'World Bank',
}

// API'den gelen ham değerleri göstergenin türüne göre okunabilir formata çevirir.
function formatTableValue(row) {
  if (row.rawValue === null || row.rawValue === undefined) return 'Veri yok'

  if (row.indicator === 'Toplam GSYH') {
    return formatCurrency(row.rawValue)
  }

  if (
    row.indicator === 'Enflasyon' ||
    row.indicator === 'İşsizlik' ||
    row.indicator === 'İnternet Kullanımı'
  ) {
    return formatPercent(row.rawValue)
  }

  if (row.indicator === 'Kur') {
    return formatExchangeRate(row.rawValue)
  }

  if (row.indicator === 'Nüfus') {
    return Number(row.rawValue).toLocaleString('tr-TR')
  }

  if (row.indicator === 'Yaşam Süresi') {
    return `${Number(row.rawValue).toFixed(1)} yıl`
  }

  return String(row.rawValue)
}

// Sayfa açılırken daha önce seçilmiş ülke varsa localStorage'dan alır.
function getInitialSelectedCountry() {
  return localStorage.getItem(tableStorageKeys.selectedCountry) || 'TUR'
}

function DataTablePage() {
  // URL içindeki search parametresi, üst global aramadan gelen değeri okumak için kullanılır.
  const [searchParams] = useSearchParams()

  // Ülke listesi, seçili ülke, tablo verileri, modal ve durum yönetimleri.
  const [countries, setCountries] = useState(fallbackCountries)
  const [selectedCountry, setSelectedCountry] = useState(
    getInitialSelectedCountry,
  )
  const [selectedCountryName, setSelectedCountryName] = useState('Türkiye')
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '')
  const [rows, setRows] = useState([])
  const [rowsCountry, setRowsCountry] = useState('')
  const [editingRow, setEditingRow] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Üst global arama kutusundan gelen query parametresini tablo aramasına aktarır.
  useEffect(() => {
    setSearchTerm(searchParams.get('search') || '')
  }, [searchParams])

  // Kullanıcının son seçtiği ülke localStorage üzerinde saklanır.
  useEffect(() => {
    localStorage.setItem(tableStorageKeys.selectedCountry, selectedCountry)
  }, [selectedCountry])

  // World Bank API üzerinden gerçek ülke listesini çeker.
  useEffect(() => {
    async function loadCountries() {
      try {
        const apiCountries = await fetchCountries()

        if (apiCountries.length > 0) {
          setCountries(apiCountries)
        }
      } catch (err) {
        console.error('Ülke listesi alınamadı:', err)
      }
    }

    loadCountries()
  }, [])

  // Seçilen ülkeye ait tablo verilerini önce localStorage'dan, yoksa World Bank API'den getirir.
  // Böylece kullanıcı düzenleme/silme yaptıysa sayfa yenilenince değişiklikler korunur.
  useEffect(() => {
    async function loadTableData() {
      try {
        setLoading(true)
        setError('')

        const country =
          countries.find((item) => item.code === selectedCountry) ||
          fallbackCountries.find((item) => item.code === selectedCountry)

        const countryName = country?.name || 'Türkiye'
        setSelectedCountryName(countryName)

        const storageKey = `datavision-table-rows-${selectedCountry}`
        const savedRows = JSON.parse(localStorage.getItem(storageKey) || 'null')

        if (Array.isArray(savedRows)) {
          setRows(savedRows)
          setRowsCountry(selectedCountry)
          return
        }

        const apiRows = await fetchTableData(selectedCountry, countryName)

        const formattedRows = apiRows.map((row) => ({
          ...row,
          value: formatTableValue(row),
        }))

        setRows(formattedRows)
        setRowsCountry(selectedCountry)
        localStorage.setItem(storageKey, JSON.stringify(formattedRows))
      } catch (err) {
        setError('World Bank API tablo verileri alınırken bir sorun oluştu.')
      } finally {
        setLoading(false)
      }
    }

    loadTableData()
  }, [selectedCountry, countries])

  // Düzenleme/silme sonrası tablo verilerini sadece ilgili ülkenin localStorage anahtarına yazar.
  // Bu kontrol, bir ülkenin verisinin yanlışlıkla başka ülkeye kaydedilmesini engeller.
  useEffect(() => {
    if (rowsCountry !== selectedCountry) return

    localStorage.setItem(
      `datavision-table-rows-${selectedCountry}`,
      JSON.stringify(rows),
    )
  }, [rows, rowsCountry, selectedCountry])

  // Tablo içi arama/filtreleme işlemi.
  // Ülke, gösterge, yıl, değer, kategori, kaynak ve API kodu üzerinden arama yapılır.
  const filteredRows = useMemo(() => {
    const normalizedSearch = searchTerm.toLowerCase().trim()

    if (!normalizedSearch) return rows

    return rows.filter((row) =>
      [
        row.country,
        row.indicator,
        row.year,
        row.value,
        row.category,
        row.source,
        row.code,
      ]
        .join(' ')
        .toLowerCase()
        .includes(normalizedSearch),
    )
  }, [searchTerm, rows])

  // Düzenleme butonuna basıldığında seçili satır modal forma aktarılır.
  function openEditModal(row) {
    setEditingRow(row)
    setFormData({
      country: row.country,
      indicator: row.indicator,
      year: row.year,
      value: row.value,
      category: row.category,
      source: row.source,
    })
  }

  // Modal kapatılırken form temizlenir.
  function closeModal() {
    setEditingRow(null)
    setFormData(emptyForm)
  }

  // Modal form gönderildiğinde ilgili satır güncellenir.
  // Güncelleme localStorage'a da yansır.
  function handleSubmit(event) {
    event.preventDefault()

    const updatedRows = rows.map((row) =>
      row.id === editingRow.id ? { ...row, ...formData } : row,
    )

    setRows(updatedRows)
    closeModal()
  }

  // Silme butonuna basıldığında kullanıcıdan onay alınır ve satır listeden kaldırılır.
  function handleDelete(rowId) {
    const confirmed = window.confirm('Bu tablo verisini silmek istiyor musun?')

    if (!confirmed) return

    setRows(rows.filter((row) => row.id !== rowId))
  }

  // Kullanıcı isterse localStorage'daki tablo kopyası silinir ve veri yeniden API'den çekilir.
  function refreshApiData() {
    localStorage.removeItem(`datavision-table-rows-${selectedCountry}`)
    setRows([])
    setRowsCountry(selectedCountry)

    async function reloadFromApi() {
      try {
        setLoading(true)
        setError('')

        const country =
          countries.find((item) => item.code === selectedCountry) ||
          fallbackCountries.find((item) => item.code === selectedCountry)

        const countryName = country?.name || 'Türkiye'
        const apiRows = await fetchTableData(selectedCountry, countryName)

        const formattedRows = apiRows.map((row) => ({
          ...row,
          value: formatTableValue(row),
        }))

        setRows(formattedRows)
        setRowsCountry(selectedCountry)
        localStorage.setItem(
          `datavision-table-rows-${selectedCountry}`,
          JSON.stringify(formattedRows),
        )
      } catch (err) {
        setError('World Bank API tablo verileri yenilenirken bir sorun oluştu.')
      } finally {
        setLoading(false)
      }
    }

    reloadFromApi()
  }

  return (
    <>
      <Helmet>
        <title>Veri Tablosu | DataVision</title>
        <meta
          name="description"
          content="World Bank API'den çekilen kalkınma göstergelerini tablo üzerinden arayın, düzenleyin ve filtreleyin."
        />
      </Helmet>

      <div className="space-y-6">
        <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-slate-950/40">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-emerald-300">
                Data Table
              </p>

              <h1 className="mt-4 text-4xl font-bold text-white">
                Dinamik Gösterge Veri Tablosu
              </h1>

              <p className="mt-3 max-w-3xl text-slate-400">
                Seçilen ülkeye ait World Bank API göstergeleri tablo formatında
                dinamik olarak listelenir. Kullanıcı arama yapabilir, satırları
                düzenleyebilir veya silebilir.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <select
                value={selectedCountry}
                onChange={(event) => setSelectedCountry(event.target.value)}
                className="rounded-2xl border border-cyan-400/20 bg-slate-950 px-4 py-3 text-sm font-semibold text-white outline-none focus:border-cyan-400/50"
              >
                {countries.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={refreshApiData}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                API’den Yenile
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold text-cyan-300">
              Seçili ülke: {selectedCountryName}
            </span>

            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300">
              Kaynak: World Bank API
            </span>

            <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-xs font-semibold text-violet-300">
              CRUD: localStorage
            </span>
          </div>
        </section>

        {error && (
          <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 text-center text-slate-300">
            API verileri yükleniyor...
          </div>
        ) : (
          <DataTable
            rows={filteredRows}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            onEdit={openEditModal}
            onDelete={handleDelete}
          />
        )}
      </div>

      {editingRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-slate-950 p-6 shadow-2xl shadow-cyan-950/40">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
                  Data Table
                </p>

                <h2 className="mt-2 text-2xl font-bold text-white">
                  Gösterge Verisini Düzenle
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  API’den gelen verinin arayüz kopyasını modal form üzerinden
                  düzenleyebilirsin. Değişiklik localStorage üzerinde saklanır.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                X
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-slate-300">
                    Ülke
                  </label>
                  <input
                    value={formData.country}
                    onChange={(event) =>
                      setFormData({ ...formData, country: event.target.value })
                    }
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-400/50"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-300">
                    Gösterge
                  </label>
                  <input
                    value={formData.indicator}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        indicator: event.target.value,
                      })
                    }
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-400/50"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-300">
                    Yıl
                  </label>
                  <input
                    value={formData.year}
                    onChange={(event) =>
                      setFormData({ ...formData, year: event.target.value })
                    }
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-400/50"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-300">
                    Değer
                  </label>
                  <input
                    value={formData.value}
                    onChange={(event) =>
                      setFormData({ ...formData, value: event.target.value })
                    }
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-400/50"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-300">
                    Kategori
                  </label>
                  <input
                    value={formData.category}
                    onChange={(event) =>
                      setFormData({ ...formData, category: event.target.value })
                    }
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-400/50"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-300">
                    Kaynak
                  </label>
                  <input
                    value={formData.source}
                    onChange={(event) =>
                      setFormData({ ...formData, source: event.target.value })
                    }
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-400/50"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  Vazgeç
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
                >
                  Güncelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default DataTablePage