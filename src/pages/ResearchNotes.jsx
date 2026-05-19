import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Edit, FileText, Plus, Trash2 } from 'lucide-react'
import NoteModal from '../components/NoteModal'

// Yeni not oluştururken veya modal kapatılırken kullanılacak boş form yapısı.
const emptyForm = {
  country: '',
  title: '',
  riskLevel: 'Orta',
  description: '',
}

// Araştırmacı notlarının localStorage üzerinde tutulacağı anahtar.
const storageKey = 'datavision-notes'

// Sayfa ilk açıldığında daha önce kaydedilmiş notları localStorage'dan okur.
// Kayıt yoksa veya okuma hatası olursa boş liste döndürür.
function getInitialNotes() {
  try {
    const savedNotes = localStorage.getItem(storageKey)

    if (!savedNotes) return []

    return JSON.parse(savedNotes)
  } catch (error) {
    console.error('Notlar okunurken hata oluştu:', error)
    return []
  }
}

function ResearchNotes() {
  // Not listesi, modal durumu, düzenlenen not ve form verileri için state tanımlamaları.
  const [notes, setNotes] = useState(getInitialNotes)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [formData, setFormData] = useState(emptyForm)

  // Notlar değiştiğinde localStorage üzerine kaydeder.
  // Böylece sayfa yenilenince veya tarayıcı kapatılıp açılınca notlar kaybolmaz.
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(notes))
  }, [notes])

  // Yeni not ekleme modalını açar ve formu boş hale getirir.
  function openCreateModal() {
    setEditingNote(null)
    setFormData(emptyForm)
    setIsModalOpen(true)
  }

  // Düzenleme modalını açar ve seçilen notun bilgilerini forma aktarır.
  function openEditModal(note) {
    setEditingNote(note)
    setFormData({
      country: note.country,
      title: note.title,
      riskLevel: note.riskLevel,
      description: note.description,
    })
    setIsModalOpen(true)
  }

  // Modal kapatılırken düzenleme bilgisi ve form temizlenir.
  function closeModal() {
    setIsModalOpen(false)
    setEditingNote(null)
    setFormData(emptyForm)
  }

  // Modal form gönderildiğinde hem ekleme hem de güncelleme işlemini yönetir.
  function handleSubmit(event) {
    event.preventDefault()

    // Eğer editingNote doluysa mevcut not güncellenir.
    if (editingNote) {
      const updatedNotes = notes.map((note) =>
        note.id === editingNote.id
          ? {
              ...note,
              ...formData,
              updatedAt: new Date().toLocaleDateString('tr-TR'),
            }
          : note,
      )

      setNotes(updatedNotes)
      closeModal()
      return
    }

    // Eğer editingNote boşsa yeni not oluşturulur.
    const newNote = {
      id: crypto.randomUUID(),
      ...formData,
      createdAt: new Date().toLocaleDateString('tr-TR'),
    }

    setNotes([newNote, ...notes])
    closeModal()
  }

  // Silme işleminden önce kullanıcıdan onay alır.
  // Onay verilirse ilgili not listeden kaldırılır.
  function handleDelete(noteId) {
    const confirmed = window.confirm('Bu araştırmacı notunu silmek istiyor musun?')

    if (!confirmed) return

    setNotes(notes.filter((note) => note.id !== noteId))
  }

  // Risk seviyesine göre not etiketinin rengini belirler.
  function getRiskClass(riskLevel) {
    if (riskLevel === 'Yüksek') {
      return 'border-rose-400/20 bg-rose-400/10 text-rose-300'
    }

    if (riskLevel === 'Orta') {
      return 'border-amber-400/20 bg-amber-400/10 text-amber-300'
    }

    return 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300'
  }

  return (
    <>
      <Helmet>
        <title>Araştırmacı Notları | DataVision</title>
        <meta
          name="description"
          content="Ülke analizleri için araştırmacı notları ekleyin, düzenleyin ve silin."
        />
      </Helmet>

      <div className="space-y-6">
        <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-slate-950/40">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />

          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-amber-300">
                CRUD
              </p>

              <h1 className="mt-4 text-4xl font-bold text-white">
                Araştırmacı Notları
              </h1>

              <p className="mt-3 max-w-3xl text-slate-400">
                Bu bölümde kullanıcı ülkelere ait analiz notları ekleyebilir,
                düzenleyebilir ve silebilir. Kayıtlar localStorage üzerinde
                saklanır.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
            >
              <Plus className="h-5 w-5" />
              Yeni Not Ekle
            </button>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5">
            <p className="text-sm text-slate-400">Toplam Not</p>
            <h2 className="mt-2 text-3xl font-bold text-white">{notes.length}</h2>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5">
            <p className="text-sm text-slate-400">Yüksek Risk</p>
            <h2 className="mt-2 text-3xl font-bold text-rose-300">
              {notes.filter((note) => note.riskLevel === 'Yüksek').length}
            </h2>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5">
            <p className="text-sm text-slate-400">Kayıt Yöntemi</p>
            <h2 className="mt-2 text-2xl font-bold text-cyan-300">
              localStorage
            </h2>
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/40">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
              <FileText className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
                Not Listesi
              </p>
              <h2 className="text-xl font-bold text-white">
                Ülke Analiz Kayıtları
              </h2>
            </div>
          </div>

          {notes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/40 p-8 text-center">
              <p className="text-lg font-semibold text-white">
                Henüz araştırmacı notu eklenmedi.
              </p>
              <p className="mt-2 text-sm text-slate-400">
                İlk analiz kaydını oluşturmak için “Yeni Not Ekle” butonunu
                kullan.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {notes.map((note) => (
                <article
                  key={note.id}
                  className="rounded-2xl border border-white/10 bg-slate-950/50 p-5 transition hover:border-cyan-400/30 hover:bg-white/[0.05]"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                          {note.country}
                        </span>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${getRiskClass(
                            note.riskLevel,
                          )}`}
                        >
                          {note.riskLevel} Risk
                        </span>

                        <span className="text-xs text-slate-500">
                          {note.updatedAt
                            ? `Güncellendi: ${note.updatedAt}`
                            : `Oluşturuldu: ${note.createdAt}`}
                        </span>
                      </div>

                      <h3 className="mt-4 text-xl font-bold text-white">
                        {note.title}
                      </h3>

                      <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-400">
                        {note.description}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(note)}
                        className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-3 text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
                        title="Düzenle"
                      >
                        <Edit className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(note.id)}
                        className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-3 text-slate-300 transition hover:border-rose-400/30 hover:text-rose-300"
                        title="Sil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <NoteModal
        isOpen={isModalOpen}
        formData={formData}
        setFormData={setFormData}
        onClose={closeModal}
        onSubmit={handleSubmit}
        editingNote={editingNote}
      />
    </>
  )
}

export default ResearchNotes