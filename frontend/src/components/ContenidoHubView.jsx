import React, { useCallback, useEffect, useState } from 'react'
import {
  ArrowLeft,
  Check,
  Clapperboard,
  FilePlus2,
  Film,
  ImagePlus,
  Plus,
  Smartphone,
  Trash2,
  Video,
} from 'lucide-react'
import { AreaArtwork } from './AreaArtwork'

function CircularProgress({ percentage, size = 112, stroke = 9 }) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#f2b880"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-xl font-extrabold text-white">{percentage}%</span>
      </div>
    </div>
  )
}

export function ContenidoHubView({ areaTheme, onEditCover, onOpenNote, onNewNoteInFolder }) {
  const [data, setData] = useState(null)
  const [subView, setSubView] = useState(null) // null | 'En proceso' | 'YouTube' | 'Shorts'
  const [showAddVideo, setShowAddVideo] = useState(false)
  const [videoTitle, setVideoTitle] = useState('')
  const [videoTipo, setVideoTipo] = useState('YouTube')

  const load = useCallback(async () => {
    const res = await fetch('/api/contenido')
    if (res.ok) {
      setData(await res.json())
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    const onBack = (e) => {
      if (subView) {
        e.preventDefault()
        setSubView(null)
      }
    }
    window.addEventListener('hq-go-back', onBack)
    return () => window.removeEventListener('hq-go-back', onBack)
  }, [subView])

  const handleCreateVideo = async (e) => {
    e.preventDefault()
    if (!videoTitle.trim()) return
    const res = await fetch('/api/contenido/videos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: videoTitle.trim(), tipo: videoTipo }),
    })
    if (res.ok) {
      setVideoTitle('')
      setShowAddVideo(false)
      await load()
    }
  }

  const handleToggleStage = async (videoId, stage) => {
    const res = await fetch(`/api/contenido/videos/${encodeURIComponent(videoId)}/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage }),
    })
    if (res.ok) {
      await load()
    }
  }

  const handleDeleteVideo = async (videoId) => {
    const res = await fetch(`/api/contenido/videos/${encodeURIComponent(videoId)}`, {
      method: 'DELETE',
    })
    if (res.ok) {
      await load()
    }
  }

  if (!data) {
    return <div className="py-16 text-center text-sm text-zinc-400">Cargando Contenido...</div>
  }

  // ==================== SUBFOLDER VIEW ====================
  if (subView) {
    const notes = data.folders[subView] || []
    const folderRel = `Contenido/${subView}`

    return (
      <div className="animate-view-in space-y-6">
        <div className="relative min-h-[144px] sm:h-36 overflow-hidden rounded-3xl border border-white/10">
          <AreaArtwork style="koi" className="h-full w-full" />
          <div className="absolute inset-0 flex flex-wrap items-end justify-between gap-3 p-5 sm:p-6">
            <div>
              <button
                onClick={() => setSubView(null)}
                className="mb-2 inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Volver a Contenido
              </button>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{subView}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {subView === 'En proceso' && (
                <button
                  onClick={() => setShowAddVideo((v) => !v)}
                  className="flex items-center gap-1.5 rounded-xl bg-[#f2b880] px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-[#f5c496] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Nuevo video
                </button>
              )}
              <button
                onClick={() => onNewNoteInFolder(folderRel)}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
                  subView === 'En proceso'
                    ? 'border border-[#f2b880]/40 bg-[#f2b880]/15 text-[#f2b880] hover:bg-[#f2b880]/25'
                    : 'bg-[#f2b880] text-zinc-950 hover:bg-[#f5c496]'
                }`}
              >
                <FilePlus2 className="h-4 w-4" />
                Nueva nota
              </button>
            </div>
          </div>
        </div>

        {/* Add Video Form */}
        {subView === 'En proceso' && showAddVideo && (
          <form
            onSubmit={handleCreateVideo}
            className="animate-modal-pop flex flex-wrap items-center gap-2 rounded-2xl border border-[#f2b880]/30 bg-white/[0.04] p-3"
          >
            <input
              type="text"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              placeholder="Título del video en proceso..."
              required
              autoFocus
              className="min-w-[200px] flex-1 bg-transparent px-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
            />
            <select
              value={videoTipo}
              onChange={(e) => setVideoTipo(e.target.value)}
              className="rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white"
            >
              <option value="YouTube">YouTube</option>
              <option value="Short">Short</option>
            </select>
            <button
              type="button"
              onClick={() => setShowAddVideo(false)}
              className="rounded-xl px-3 py-2 text-xs text-zinc-400 hover:bg-white/5 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#f2b880] px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-[#f5c496] cursor-pointer"
            >
              Crear
            </button>
          </form>
        )}

        {/* En proceso: Video Pipeline Cards */}
        {subView === 'En proceso' && (
          <div className="space-y-4">
            {data.videos.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center text-xs text-zinc-500">
                No tienes videos en proceso todavía. Pulsa <strong>Nuevo video</strong> arriba para empezar uno.
              </div>
            ) : (
              data.videos.map((vid) => (
                <div
                  key={vid.id}
                  className="rounded-3xl border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Clapperboard className="h-4 w-4 shrink-0 text-[#f2b880]" />
                      <h2 className="text-base sm:text-lg font-bold text-white truncate">{vid.title}</h2>
                      <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-300">
                        {vid.tipo}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-extrabold text-[#f2b880]">{vid.percentage}%</span>
                      <button
                        onClick={() => handleDeleteVideo(vid.id)}
                        title="Eliminar video"
                        className="rounded-lg p-1.5 text-zinc-500 hover:bg-white/10 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                    {data.stages.map((stage) => {
                      const done = Boolean(vid.stages?.[stage])
                      return (
                        <button
                          key={stage}
                          data-nav-item
                          tabIndex={0}
                          onClick={() => handleToggleStage(vid.id, stage)}
                          className={`flex flex-col items-center justify-center rounded-2xl border py-3.5 px-2 transition-all cursor-pointer ${
                            done
                              ? 'border-[#f2b880] bg-[#f2b880]/20 text-white shadow-lg shadow-[#f2b880]/10'
                              : 'border-white/[0.08] bg-black/25 text-zinc-400 hover:border-white/20'
                          }`}
                        >
                          <span className="text-xs font-semibold">{stage}</span>
                          <div
                            className={`mt-2 flex h-6 w-6 items-center justify-center rounded-full ${
                              done ? 'bg-[#f2b880] text-zinc-950' : 'bg-white/10 text-transparent'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Notes inside subfolder */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-zinc-300">Notas en {subView} ({notes.length})</h2>
          {notes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-xs text-zinc-500">
              Aún no hay guiones o notas en esta carpeta. Pulsa <strong>Nueva nota</strong> arriba para crear uno.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {notes.map((n) => (
                <div
                  key={n.path}
                  data-nav-item
                  tabIndex={0}
                  onClick={() => onOpenNote(n.path)}
                  className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 hover:border-[#f2b880]/40 hover:bg-white/[0.05] transition-all cursor-pointer"
                >
                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-[#f2b880] transition-colors">
                      {n.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs text-zinc-400">
                      {n.excerpt || 'Nota vacía'}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs text-zinc-500">
                    <span>{n.word_count} palabras</span>
                    <span className="font-semibold text-[#f2b880]">Abrir →</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  // ==================== MAIN CONTENIDO VIEW (3 SQUARE CARDS) ====================
  const cards = [
    {
      id: 'En proceso',
      title: 'En proceso',
      desc: `${data.videos.length} videos en producción`,
      icon: Clapperboard,
      hasRing: true,
      count: (data.folders['En proceso'] || []).length,
    },
    {
      id: 'YouTube',
      title: 'YouTube',
      desc: 'Guiones de videos largos',
      icon: Video,
      hasRing: false,
      count: (data.folders['YouTube'] || []).length,
    },
    {
      id: 'Shorts',
      title: 'Shorts',
      desc: 'Guiones de videos cortos',
      icon: Smartphone,
      hasRing: false,
      count: (data.folders['Shorts'] || []).length,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="relative h-36 overflow-hidden rounded-3xl border border-white/10">
        <AreaArtwork
          style={areaTheme?.image_style || 'koi'}
          coverUrl={areaTheme?.cover_url}
          posX={areaTheme?.cover_pos_x}
          posY={areaTheme?.cover_pos_y}
          zoom={areaTheme?.cover_zoom}
          className="h-full w-full"
        />
        <div className="absolute inset-0 flex items-end justify-between p-6">
          <div>
            <span className="text-xs text-zinc-300">myVault / Contenido</span>
            <h1 className="text-3xl font-extrabold text-white">Creación de contenido</h1>
          </div>
          {onEditCover && (
            <button
              onClick={onEditCover}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/50 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-md hover:bg-black/75 cursor-pointer"
            >
              <ImagePlus className="h-3.5 w-3.5 text-[#f2b880]" />
              <span>{areaTheme?.cover_url ? 'Portada / Ajustar' : 'Portada'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 Square Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon
          return (
            <div
              key={c.id}
              data-nav-item
              tabIndex={0}
              onClick={() => setSubView(c.id)}
              className="group relative flex aspect-square flex-col items-center justify-between overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6 text-center hover:border-[#f2b880]/50 hover:bg-white/[0.05] transition-all cursor-pointer"
            >
              <div className="flex w-full items-center justify-between text-xs text-zinc-400">
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-300">
                  {c.count} notas
                </span>
                <Icon className="h-4 w-4 text-[#f2b880]" />
              </div>

              <div className="my-auto flex flex-col items-center justify-center gap-3">
                {c.hasRing ? (
                  <CircularProgress percentage={data.overall_percentage} size={116} stroke={10} />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-[#f2b880]/10 text-[#f2b880] group-hover:scale-105 transition-transform">
                    <Icon className="h-10 w-10" />
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-extrabold text-white group-hover:text-[#f2b880] transition-colors">
                    {c.title}
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400">{c.desc}</p>
                </div>
              </div>

              <div className="text-xs font-semibold text-[#f2b880]">Entrar →</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
