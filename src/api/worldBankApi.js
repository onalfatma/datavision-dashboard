import axios from 'axios'

// World Bank API'nin temel adresi.
// Tüm ülke ve gösterge verileri bu ana adres üzerinden çekilir.
const BASE_URL = 'https://api.worldbank.org/v2'

// Projede kullanılan World Bank API gösterge kodları burada merkezi olarak tutulur.
// Böylece Dashboard, Veri Tablosu, Ülke Karşılaştırma ve Bölgesel Analiz sayfaları
// aynı gösterge listesini ortak şekilde kullanabilir.
export const indicators = {
  gdp: {
    code: 'NY.GDP.MKTP.CD',
    name: 'Toplam GSYH',
    category: 'Ekonomik',
  },
  inflation: {
    code: 'FP.CPI.TOTL.ZG',
    name: 'Enflasyon',
    category: 'Ekonomik',
  },
  exchangeRate: {
    code: 'PA.NUS.FCRF',
    name: 'Kur',
    category: 'Finansal',
  },
  unemployment: {
    code: 'SL.UEM.TOTL.ZS',
    name: 'İşsizlik',
    category: 'Sosyal',
  },
  internet: {
    code: 'IT.NET.USER.ZS',
    name: 'İnternet Kullanımı',
    category: 'Dijital',
  },
  population: {
    code: 'SP.POP.TOTL',
    name: 'Nüfus',
    category: 'Demografik',
  },
  lifeExpectancy: {
    code: 'SP.DYN.LE00.IN',
    name: 'Yaşam Süresi',
    category: 'Sosyal',
  },
}

// API'den gelen veri dizisi içinde değeri boş olmayan en güncel kaydı bulur.
// World Bank API bazı yıllar için null veri döndürebildiği için bu kontrol gereklidir.
export function getLatestValidValue(data = []) {
  return data.find((item) => item.value !== null && item.value !== undefined)
}

// Kullanıcının seçtiği yıla ait veriyi bulur.
// Dashboard'daki yıl seçimi bu fonksiyon üzerinden çalışır.
export function getValueByYear(data = [], year) {
  return data.find(
    (item) =>
      item.date === String(year) &&
      item.value !== null &&
      item.value !== undefined,
  )
}

// World Bank API'den ülke listesini çeker.
// Sadece gerçek ülke kayıtlarını almak için başkenti olan veriler filtrelenir.
export async function fetchCountries() {
  const response = await axios.get(`${BASE_URL}/country`, {
    params: {
      format: 'json',
      per_page: 300,
    },
  })

  const countries = response.data?.[1] || []

  return countries
    .filter((country) => country.capitalCity)
    .map((country) => ({
      code: country.id,
      name: country.name,
      region: country.region?.value || 'Bilinmiyor',
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

// Seçilen ülke ve seçilen gösterge koduna göre World Bank API'den veri çeker.
// Örneğin TUR + NY.GDP.MKTP.CD gönderilirse Türkiye'nin GSYH verileri gelir.
export async function fetchIndicatorData(countryCode, indicatorCode) {
  const response = await axios.get(
    `${BASE_URL}/country/${countryCode}/indicator/${indicatorCode}`,
    {
      params: {
        format: 'json',
        per_page: 20,
      },
    },
  )

  return response.data?.[1] || []
}

// Dashboard sayfası için gerekli tüm göstergeleri tek seferde çeker.
// Promise.all kullanıldığı için istekler sırayla değil, aynı anda gönderilir.
// Bu da sayfanın daha hızlı veri almasını sağlar.
export async function fetchDashboardData(countryCode = 'TUR') {
  const [
    gdpData,
    inflationData,
    exchangeRateData,
    unemploymentData,
    internetData,
    populationData,
    lifeExpectancyData,
  ] = await Promise.all([
    fetchIndicatorData(countryCode, indicators.gdp.code),
    fetchIndicatorData(countryCode, indicators.inflation.code),
    fetchIndicatorData(countryCode, indicators.exchangeRate.code),
    fetchIndicatorData(countryCode, indicators.unemployment.code),
    fetchIndicatorData(countryCode, indicators.internet.code),
    fetchIndicatorData(countryCode, indicators.population.code),
    fetchIndicatorData(countryCode, indicators.lifeExpectancy.code),
  ])

  return {
    // Stat Card alanlarında kullanılacak en güncel dolu değerler.
    gdp: getLatestValidValue(gdpData),
    inflation: getLatestValidValue(inflationData),
    exchangeRate: getLatestValidValue(exchangeRateData),
    unemployment: getLatestValidValue(unemploymentData),
    internet: getLatestValidValue(internetData),
    population: getLatestValidValue(populationData),
    lifeExpectancy: getLatestValidValue(lifeExpectancyData),

    // Grafiklerde ve yıl seçimi alanında kullanılacak yıllık veri serileri.
    // reverse() ile eski yıldan yeni yıla doğru sıralama yapılır.
    gdpSeries: gdpData.filter((item) => item.value !== null).reverse(),
    inflationSeries: inflationData.filter((item) => item.value !== null).reverse(),
    exchangeRateSeries: exchangeRateData
      .filter((item) => item.value !== null)
      .reverse(),
    unemploymentSeries: unemploymentData
      .filter((item) => item.value !== null)
      .reverse(),
    internetSeries: internetData.filter((item) => item.value !== null).reverse(),
    populationSeries: populationData
      .filter((item) => item.value !== null)
      .reverse(),
    lifeExpectancySeries: lifeExpectancyData
      .filter((item) => item.value !== null)
      .reverse(),
  }
}

// Veri Tablosu sayfası için tüm göstergeleri tablo satırı haline getirir.
// Her gösterge için API'den en güncel değer alınır ve tabloya uygun nesne yapısı oluşturulur.
export async function fetchTableData(countryCode = 'TUR', countryName = 'Türkiye') {
  const indicatorEntries = Object.entries(indicators)

  const results = await Promise.all(
    indicatorEntries.map(async ([key, indicator]) => {
      const data = await fetchIndicatorData(countryCode, indicator.code)
      const latest = getLatestValidValue(data)

      return {
        id: `${countryCode}-${key}`,
        country: countryName,
        indicator: indicator.name,
        year: latest?.date || 'Veri yok',
        rawValue: latest?.value ?? null,
        value: latest?.value ?? 'Veri yok',
        category: indicator.category,
        source: 'World Bank',
        code: indicator.code,
      }
    }),
  )

  return results
}

// Ülke karşılaştırma, dünya haritası ve bölgesel analiz sayfaları için kullanılır.
// Verilen ülke listesine göre aynı göstergeyi birden fazla ülke için çeker.
export async function fetchComparisonData(countryList = [], indicatorCode) {
  const results = await Promise.all(
    countryList.map(async (country) => {
      const data = await fetchIndicatorData(country.code, indicatorCode)
      const latest = getLatestValidValue(data)

      return {
        country: country.name,
        code: country.code,
        year: latest?.date || 'Veri yok',
        value: latest?.value ?? 0,
      }
    }),
  )

  return results
}