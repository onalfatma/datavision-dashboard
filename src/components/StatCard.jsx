import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

// Dashboard üzerinde kullanılan profesyonel özet gösterge kartı bileşeni.
// Bu component; başlık, değer, açıklama, ikon, trend etiketi ve renk tonunu dışarıdan alır.
function StatCard({ title, value, description, icon: Icon, trend, tone = 'cyan' }) {
  // Kartın renk temasını belirleyen Tailwind sınıfları.
  // tone prop'una göre ikon kutusu farklı renkte gösterilir.
  const toneClasses = {
    cyan: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300 shadow-cyan-950/30',
    violet: 'border-violet-400/30 bg-violet-400/10 text-violet-300 shadow-violet-950/30',
    emerald: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300 shadow-emerald-950/30',
    amber: 'border-amber-400/30 bg-amber-400/10 text-amber-300 shadow-amber-950/30',
    rose: 'border-rose-400/30 bg-rose-400/10 text-rose-300 shadow-rose-950/30',
    blue: 'border-blue-400/30 bg-blue-400/10 text-blue-300 shadow-blue-950/30',
  }

  // Trend değeri + ile başlıyorsa olumlu, değilse uyarı/negatif görünümde gösterilir.
  const isPositive = trend?.startsWith('+')

  return (
    <article className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.045] p-5 shadow-2xl shadow-slate-950/30 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-white/[0.07]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="flex items-start justify-between gap-4">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl border shadow-lg ${toneClasses[tone]}`}
        >
          <Icon className="h-6 w-6" />
        </div>

        {/* Trend etiketi varsa kartın sağ üstünde küçük rozet olarak gösterilir. */}
        {trend && (
          <div
            className={`flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${
              isPositive
                ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300'
                : 'border-rose-400/20 bg-rose-400/10 text-rose-300'
            }`}
          >
            {isPositive ? (
              <ArrowUpRight className="h-3.5 w-3.5" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5" />
            )}
            {trend}
          </div>
        )}
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-slate-400">{title}</p>
        <h3 className="mt-2 text-3xl font-bold tracking-tight text-white">
          {value}
        </h3>
        <p className="mt-2 min-h-10 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </article>
  )
}

export default StatCard