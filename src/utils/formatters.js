// Büyük parasal değerleri okunabilir hale getirir.
// Örneğin 1.500.000.000.000 değerini $1.50T formatına çevirir.
export function formatCurrency(value) {
  if (!value) return 'Veri yok'

  if (value >= 1_000_000_000_000) {
    return `$${(value / 1_000_000_000_000).toFixed(2)}T`
  }

  if (value >= 1_000_000_000) {
    return `$${(value / 1_000_000_000).toFixed(2)}B`
  }

  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}M`
  }

  return `$${value.toLocaleString('tr-TR')}`
}

// Yüzdelik verileri düzenler.
// Enflasyon, işsizlik ve internet kullanımı gibi oranları % formatında gösterir.
export function formatPercent(value) {
  if (value === null || value === undefined) return 'Veri yok'

  return `%${Number(value).toFixed(1)}`
}

// Kur değerini düzenler.
// API'den gelen kur verisini iki ondalıklı TL formatında gösterir.
export function formatExchangeRate(value) {
  if (value === null || value === undefined) return 'Veri yok'

  return `₺${Number(value).toFixed(2)}`
}

// Grafiklerde büyük sayıları sadeleştirir.
// Özellikle GSYH gibi çok büyük değerleri grafik ekseninde daha okunabilir hale getirir.
export function formatCompactNumber(value) {
  if (!value) return 0

  if (value >= 1_000_000_000_000) {
    return Number((value / 1_000_000_000_000).toFixed(2))
  }

  if (value >= 1_000_000_000) {
    return Number((value / 1_000_000_000).toFixed(2))
  }

  return Number(value.toFixed(2))
}