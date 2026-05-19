import { Helmet } from 'react-helmet-async'
import {
  Banknote,
  CircleDollarSign,
  Globe2,
  HeartPulse,
  TrendingUp,
  Users,
} from 'lucide-react'

// Bu liste, projede kullanılan World Bank API göstergelerini açıklar.
// Her gösterge için başlık, API kodu, açıklama, kullanım alanı, ikon ve renk tonu belirlenmiştir.
const sourceItems = [
  {
    title: 'Toplam GSYH',
    code: 'NY.GDP.MKTP.CD',
    description: 'Ülkenin toplam ekonomik üretim değerini gösterir.',
    usage:
      'Dashboard kartlarında, trend grafiğinde ve ülke karşılaştırma modülünde kullanılır.',
    icon: Banknote,
    tone: 'cyan',
  },
  {
    title: 'Enflasyon',
    code: 'FP.CPI.TOTL.ZG',
    description: 'Fiyatlar genel seviyesindeki yıllık değişim oranını gösterir.',
    usage:
      'Risk değerlendirmesi ve ekonomik istikrar uyarısı üretmek için kullanılır.',
    icon: TrendingUp,
    tone: 'rose',
  },
  {
    title: 'Kur',
    code: 'PA.NUS.FCRF',
    description: 'Yerel para biriminin dolar karşısındaki ortalama değeridir.',
    usage:
      'Finansal gösterge kartlarında ve veri tablosunda kullanılır.',
    icon: CircleDollarSign,
    tone: 'violet',
  },
  {
    title: 'İşsizlik',
    code: 'SL.UEM.TOTL.ZS',
    description: 'İşgücüne dahil olup iş bulamayan nüfus oranını gösterir.',
    usage:
      'Sosyal risk analizi ve karar destek mekanizmasında kullanılır.',
    icon: Users,
    tone: 'amber',
  },
  {
    title: 'İnternet Kullanımı',
    code: 'IT.NET.USER.ZS',
    description: 'Nüfus içinde internet kullanan bireylerin oranını gösterir.',
    usage:
      'Dijitalleşme eğilimi grafiğinde, dünya haritasında ve kalkınma skorlarında kullanılır.',
    icon: Globe2,
    tone: 'emerald',
  },
  {
    title: 'Nüfus',
    code: 'SP.POP.TOTL',
    description: 'Ülkenin toplam nüfus değerini gösterir.',
    usage:
      'Veri tablosunda demografik gösterge olarak kullanılır.',
    icon: Users,
    tone: 'cyan',
  },
  {
    title: 'Yaşam Süresi',
    code: 'SP.DYN.LE00.IN',
    description: 'Bir ülkedeki ortalama yaşam beklentisini yıl cinsinden gösterir.',
    usage:
      'Dünya haritası görünümünde, veri tablosunda ve bölgesel analiz raporlarında kullanılır.',
    icon: HeartPulse,
    tone: 'rose',
  },
]

// Göstergelerin ikon kutularında kullanılacak Tailwind renk sınıfları.
// tone alanına göre her gösterge farklı bir görsel kimlik kazanır.
const toneClasses = {
  cyan: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300',
  rose: 'border-rose-400/30 bg-rose-400/10 text-rose-300',
  violet: 'border-violet-400/30 bg-violet-400/10 text-violet-300',
  amber: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  emerald: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
}

function DataSources() {
  return (
    <>
      <Helmet>
        <title>Veri Kaynakları | DataVision</title>
        <meta
          name="description"
          content="DataVision projesinde kullanılan World Bank API göstergeleri ve veri kaynakları."
        />
      </Helmet>

      <div className="space-y-6">
        <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-slate-950/40">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-rose-400/10 blur-3xl" />

          <p className="relative text-sm uppercase tracking-[0.35em] text-rose-300">
            Kaynaklar
          </p>

          <h1 className="relative mt-4 text-4xl font-bold text-white">
            Veri Kaynakları ve API Bilgileri
          </h1>

          <p className="relative mt-3 max-w-3xl text-slate-400">
            Bu sayfada projede kullanılan açık veri kaynağı, World Bank API
            gösterge kodları ve bu göstergelerin sistemde hangi amaçla
            kullanıldığı açıklanmaktadır.
          </p>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-xl shadow-slate-950/30">
            <h2 className="text-xl font-bold text-white">World Bank API</h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              DataVision projesinde ülkelerin ekonomik, sosyal, demografik ve
              dijital kalkınma göstergelerini çekmek için World Bank açık veri
              servisi kullanılmaktadır. Bu servis API key gerektirmeden JSON
              formatında veri sağlamaktadır.
            </p>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-xl shadow-slate-950/30">
            <h2 className="text-xl font-bold text-white">Projedeki Kullanımı</h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              API verileri dashboard kartlarında, grafiklerde, veri tablosunda,
              dünya haritası görünümünde, ülke karşılaştırma ekranında,
              bölgesel analiz raporlarında ve karar destek alanında dinamik
              olarak kullanılmaktadır.
            </p>
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/40">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
                API Göstergeleri
              </p>

              <h2 className="mt-2 text-2xl font-bold text-white">
                Kullanılan Veri Setleri
              </h2>
            </div>

            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300">
              7 dinamik gösterge
            </span>
          </div>

          <div className="mt-6 grid gap-4">
            {sourceItems.map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.code}
                  className="group rounded-2xl border border-white/10 bg-slate-950/50 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-400/30 hover:bg-white/[0.06]"
                >
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex items-start gap-4">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${toneClasses[item.tone]}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          {item.title}
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-slate-400">
                          {item.description}
                        </p>

                        <p className="mt-2 text-xs leading-5 text-slate-500">
                          {item.usage}
                        </p>
                      </div>
                    </div>

                    <div className="w-fit rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-cyan-400">
                        World Bank API Kodu
                      </p>

                      <p className="mt-1 font-mono text-xs font-bold text-cyan-200">
                        {item.code}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </>
  )
}

export default DataSources