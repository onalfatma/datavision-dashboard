// Ekonomik ve sosyal göstergelere göre basit karar destek uyarısı üretir.
// Bu fonksiyon Dashboard sayfasında seçilen ülke ve yılın durumunu yorumlamak için kullanılır.
export function getDecisionAlert({ inflation, unemployment, internet }) {
  // Enflasyon %20'nin üzerindeyse ekonomik istikrar açısından yüksek risk uyarısı verilir.
  if (inflation && inflation > 20) {
    return {
      level: 'Yüksek Risk',
      title: 'Ekonomik İstikrar Uyarısı',
      message:
        'Enflasyon oranı belirlenen eşik değerin üzerinde olduğu için ekonomik istikrar açısından dikkat edilmesi gerekir.',
      color: 'amber',
    }
  }

  // İşsizlik oranı %10'un üzerindeyse istihdam piyasası için risk uyarısı verilir.
  if (unemployment && unemployment > 10) {
    return {
      level: 'Orta Risk',
      title: 'İstihdam Riski',
      message:
        'İşsizlik oranı %10 seviyesinin üzerinde olduğu için istihdam piyasasında risk görülmektedir.',
      color: 'rose',
    }
  }

  // İnternet kullanım oranı %60'ın altındaysa dijital gelişim açısından uyarı verilir.
  if (internet && internet < 60) {
    return {
      level: 'Dijital Gelişim Riski',
      title: 'Dijitalleşme Seviyesi Düşük',
      message:
        'İnternet kullanım oranı düşük olduğu için dijital kalkınma açısından gelişim ihtiyacı bulunmaktadır.',
      color: 'violet',
    }
  }

  // Yukarıdaki risk koşulları oluşmuyorsa göstergeler dengeli kabul edilir.
  return {
    level: 'Düşük Risk',
    title: 'Göstergeler Dengeli',
    message:
      'Seçilen göstergeler genel olarak kabul edilebilir seviyededir. Kritik bir uyarı bulunmamaktadır.',
    color: 'emerald',
  }
}