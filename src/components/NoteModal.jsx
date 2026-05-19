import { X } from 'lucide-react'

// NoteModal componenti, Araştırmacı Notları sayfasında kullanılan form penceresidir.
// Hem yeni not ekleme hem de mevcut notu düzenleme işlemi bu modal üzerinden yapılır.
function NoteModal({
  isOpen,
  formData,
  setFormData,
  onClose,
  onSubmit,
  editingNote,
}) {
  // Modal açık değilse ekrana hiçbir şey basılmaz.
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-slate-950 p-6 shadow-2xl shadow-cyan-950/40">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
              Araştırmacı Notu
            </p>

            <h2 className="mt-2 text-2xl font-bold text-white">
              {editingNote ? 'Notu Düzenle' : 'Yeni Not Ekle'}
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Ülke analizleri için kısa değerlendirme ve risk notu oluştur.
            </p>
          </div>

          {/* Modalı kapatma butonu. */}
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-white/10 bg-white/5 p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form gönderildiğinde ekleme veya güncelleme işlemi üst componentteki onSubmit fonksiyonuyla yapılır. */}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-300">Ülke</label>
            <input
              value={formData.country}
              onChange={(event) =>
                setFormData({ ...formData, country: event.target.value })
              }
              placeholder="Örn: Türkiye"
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/50"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-300">Başlık</label>
            <input
              value={formData.title}
              onChange={(event) =>
                setFormData({ ...formData, title: event.target.value })
              }
              placeholder="Örn: Enflasyon değerlendirmesi"
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/50"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-300">
              Risk Seviyesi
            </label>

            {/* Risk seviyesi seçimi, not kartının rengini belirlemek için kullanılır. */}
            <select
              value={formData.riskLevel}
              onChange={(event) =>
                setFormData({ ...formData, riskLevel: event.target.value })
              }
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-cyan-400/50"
            >
              <option className="bg-slate-950" value="Düşük">
                Düşük
              </option>
              <option className="bg-slate-950" value="Orta">
                Orta
              </option>
              <option className="bg-slate-950" value="Yüksek">
                Yüksek
              </option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-300">
              Açıklama
            </label>
            <textarea
              value={formData.description}
              onChange={(event) =>
                setFormData({ ...formData, description: event.target.value })
              }
              placeholder="Analiz notunu buraya yaz..."
              rows="4"
              className="mt-2 w-full resize-none rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/50"
              required
            />
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              Vazgeç
            </button>

            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
            >
              {editingNote ? 'Güncelle' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default NoteModal