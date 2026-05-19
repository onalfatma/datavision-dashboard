import { Edit, Trash2 } from 'lucide-react'

// DataTable componenti, API'den veya localStorage'dan gelen satırları tablo halinde gösterir.
// Arama kutusu, düzenleme ve silme butonları da bu component içinde yer alır.
function DataTable({ rows, searchTerm, setSearchTerm, onEdit, onDelete }) {
  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/40">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
            Data Table
          </p>

          <h2 className="mt-2 text-2xl font-bold text-white">
            Dinamik Gösterge Listesi
          </h2>
        </div>

        {/* Tablo içi arama kutusu. Kullanıcı ülke, gösterge veya yıl yazarak tabloyu filtreleyebilir. */}
        <input
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Ülke, gösterge veya yıl ara..."
          className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50 lg:max-w-sm"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-white/5 text-slate-300">
              <tr>
                <th className="px-4 py-4">Ülke</th>
                <th className="px-4 py-4">Gösterge</th>
                <th className="px-4 py-4">Yıl</th>
                <th className="px-4 py-4">Değer</th>
                <th className="px-4 py-4">Kategori</th>
                <th className="px-4 py-4">Kaynak</th>
                <th className="px-4 py-4 text-right">İşlemler</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/10">
              {rows.length === 0 ? (
                // Arama sonucunda eşleşen veri yoksa kullanıcıya bilgi mesajı gösterilir.
                <tr>
                  <td
                    colSpan="7"
                    className="px-4 py-10 text-center text-slate-400"
                  >
                    Arama kriterine uygun veri bulunamadı.
                  </td>
                </tr>
              ) : (
                // Gelen satırlar tablo içinde listelenir.
                rows.map((row) => (
                  <tr
                    key={row.id}
                    className="text-slate-400 transition hover:bg-white/[0.04]"
                  >
                    <td className="px-4 py-4 font-medium text-white">
                      {row.country}
                    </td>

                    <td className="px-4 py-4">{row.indicator}</td>

                    <td className="px-4 py-4">{row.year}</td>

                    <td className="px-4 py-4 font-semibold text-cyan-300">
                      {row.value}
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-semibold text-violet-300">
                        {row.category}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                        {row.source}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        {/* Düzenle butonu: seçilen satırı modal forma gönderir. */}
                        <button
                          type="button"
                          onClick={() => onEdit(row)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
                          title="Düzenle"
                        >
                          <Edit className="h-4 w-4" />
                        </button>

                        {/* Sil butonu: seçilen satırın id değerini üst componentteki silme fonksiyonuna gönderir. */}
                        <button
                          type="button"
                          onClick={() => onDelete(row.id)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-rose-400/30 hover:text-rose-300"
                          title="Sil"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Bu tablo, API’den gelen göstergelerin aranabilir ve CRUD işlemleri
        uygulanabilir biçimde sunulması için hazırlanmıştır.
      </p>
    </div>
  )
}

export default DataTable