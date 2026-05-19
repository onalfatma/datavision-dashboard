# DataVision - Küresel Kalkınma ve Refah İzleme Paneli

DataVision, World Bank API üzerinden ülkelerin ekonomik, sosyal, demografik ve dijital kalkınma göstergelerini dinamik olarak çeken bir React dashboard projesidir.

Proje; GSYH, enflasyon, döviz kuru, işsizlik, internet kullanımı, nüfus ve yaşam süresi gibi göstergeleri kullanıcı dostu bir arayüzde sunar. Ayrıca ülke karşılaştırma, dünya haritası görünümü, bölgesel analiz raporları, veri tablosu, CRUD işlemleri ve araştırmacı notları gibi modüller içerir.

## Projenin Amacı

Bu projenin amacı, açık veri kaynaklarından alınan kalkınma göstergelerini görsel ve etkileşimli bir dashboard yapısında sunmaktır.

Kullanıcılar seçilen ülke ve yıla göre verileri inceleyebilir, ülkeleri karşılaştırabilir, tablo üzerinde arama yapabilir ve analiz notları oluşturabilir.

## Kullanılan Teknolojiler

- React
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- Recharts
- Chart.js
- React Chart.js 2
- React Helmet Async
- Lucide React
- localStorage
- World Bank API

## Kullanılan Veri Kaynağı

Projede açık veri kaynağı olarak World Bank API kullanılmıştır.

API temel adresi:

```text
https://api.worldbank.org/v2
```

Kullanılan göstergeler:

| Gösterge | World Bank API Kodu |
|---|---|
| Toplam GSYH | NY.GDP.MKTP.CD |
| Enflasyon | FP.CPI.TOTL.ZG |
| Kur | PA.NUS.FCRF |
| İşsizlik | SL.UEM.TOTL.ZS |
| İnternet Kullanımı | IT.NET.USER.ZS |
| Nüfus | SP.POP.TOTL |
| Yaşam Süresi | SP.DYN.LE00.IN |

## Proje Modülleri

### Dashboard

Seçilen ülke ve yıla göre temel kalkınma göstergelerini stat card ve grafiklerle gösterir. Ayrıca karar destek mekanizması ile enflasyon, işsizlik ve internet kullanımı değerlerine göre risk uyarısı üretir.

### Dünya Haritası Görünümü

Ülkelerin GSYH, internet erişimi ve yaşam süresi göstergelerini harita benzeri global görünüm üzerinde gösterir.

### Ülke Karşılaştırma Modülü

Kullanıcı, farklı ülkeleri seçerek aynı gösterge üzerinden karşılaştırma yapabilir. Karşılaştırma sonuçları grafik ve liste görünümüyle sunulur.

### Bölgesel Analiz Raporları

Ülkeler bölgelere ayrılarak GSYH, internet kullanımı, yaşam süresi ve işsizlik göstergeleri üzerinden analiz edilir. Bu sayfada Chart.js ile radar ve bar grafikler kullanılmıştır.

### Veri Tablosu

World Bank API’den gelen göstergeler tablo halinde listelenir. Kullanıcı tablo içinde ülke, yıl, gösterge, değer veya API kodu üzerinden arama yapabilir.

### CRUD İşlemleri

Veri Tablosu ve Araştırmacı Notları bölümlerinde ekleme, düzenleme ve silme işlemleri uygulanmıştır.

World Bank API harici bir açık veri servisi olduğu için API üzerindeki resmi veriler değiştirilmez. CRUD işlemleri frontend tarafında localStorage üzerinde saklanır.

### Araştırmacı Notları

Kullanıcı ülkelere ait analiz notları ekleyebilir, düzenleyebilir ve silebilir. Notlar localStorage üzerinde saklanır.

### Veri Kaynakları

Projede kullanılan World Bank API göstergeleri, API kodları ve bu göstergelerin projedeki kullanım alanları açıklanır.

## SEO Kullanımı

React Helmet Async kullanılarak her sayfa için ayrı title ve meta description tanımlanmıştır.

## Projeyi Çalıştırma

Projeyi çalıştırmak için önce bağımlılıkları yükleyin:

```bash
npm install
```

Ardından geliştirme sunucusunu başlatın:

```bash
npm run dev
```

Tarayıcıda şu adres açılır:

```text
http://localhost:5173
```

## Build Alma

Projenin production build çıktısını almak için:

```bash
npm run build
```

## Proje Yapısı

```text
src
├── api
│   └── worldBankApi.js
├── components
│   ├── DataTable.jsx
│   ├── Header.jsx
│   ├── NoteModal.jsx
│   ├── Sidebar.jsx
│   └── StatCard.jsx
├── pages
│   ├── CountryCompare.jsx
│   ├── Dashboard.jsx
│   ├── DataSources.jsx
│   ├── DataTablePage.jsx
│   ├── RegionalAnalysis.jsx
│   ├── ResearchNotes.jsx
│   └── WorldMapView.jsx
├── utils
│   ├── decisionRules.js
│   └── formatters.js
├── App.jsx
└── main.jsx
```

## Öne Çıkan Özellikler

- Dinamik World Bank API veri çekimi
- Ülke ve yıl bazlı dashboard
- En az 4 stat card ile özet gösterge sunumu
- Dünya haritası görünümü
- Ülke karşılaştırma modülü
- Bölgesel analiz raporları
- Chart.js radar ve bar grafik kullanımı
- Recharts grafik kullanımı
- Veri tablosu ve arama/filtreleme
- Modal form ile düzenleme işlemi
- localStorage destekli CRUD işlemleri
- SEO için dinamik title ve meta açıklamaları
- Tailwind CSS ile modern responsive arayüz

## Geliştirici

Bu proje, açık veri kaynakları kullanılarak geliştirilen bir küresel kalkınma ve refah izleme dashboard uygulamasıdır.