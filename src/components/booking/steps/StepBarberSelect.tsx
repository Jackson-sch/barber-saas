'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Scissors,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Crown,
} from 'lucide-react'
import type { BookingBarber } from '../types'

interface StepBarberSelectProps {
  barbers: BookingBarber[]
  selectedBarber: string | null
  onSelectBarber: (id: string) => void
  onBack: () => void
  onContinue: () => void
}

interface BarberShowcaseCardProps {
  barber: BookingBarber
  isSelected: boolean
  onClick: () => void
}

function BarberShowcaseCard({ barber, isSelected, onClick }: BarberShowcaseCardProps) {
  const heroImage = barber.portrait_url || barber.avatar_url || null
  const isCustomPortrait = Boolean(barber.portrait_url)
  const primarySpec = barber.specialties?.[0] || 'Corte & Estilo'
  const secondarySpec = barber.specialties?.[1] || 'Perfilado & Barba'
  const extraSpecs = (barber.specialties || []).slice(2, 6)
  const isMaster = barber.role === 'OWNER'
  const displayInitial =
    (barber.nickname || barber.full_name || 'B').trim().charAt(0).toUpperCase() || 'B'

  const renderFichaTecnica = (mobileGlass = false) => (
    <div
      className={
        mobileGlass
          ? 'rounded-2xl bg-[#07080E]/68 backdrop-blur-md border border-white/[0.12] light:bg-slate-950/75 light:border-white/15 p-3 space-y-2 shadow-lg shadow-black/40'
          : 'rounded-2xl bg-[#07080E]/85 border border-amber-500/15 light:bg-slate-950/75 light:backdrop-blur-md light:border-white/12 light:shadow-inner p-4 space-y-3'
      }
    >
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.08] light:border-white/10">
        <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-300 light:text-slate-300 truncate">
          Ficha Técnica
        </span>
        <span className="text-[10px] font-mono font-bold text-amber-300 light:text-slate-200 uppercase whitespace-nowrap shrink-0">
          {barber.specialties?.length ? `${barber.specialties.length} Técnicas` : 'Activo'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-x-3 sm:gap-x-4 gap-y-2.5 sm:gap-y-3">
        <div className="min-w-0">
          <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 light:text-slate-400 block">
            Especialidad
          </span>
          <span className="text-xs font-bold text-white light:text-white truncate block mt-0.5">
            {primarySpec}
          </span>
        </div>
        <div className="min-w-0">
          <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 light:text-slate-400 block">
            Dominio
          </span>
          <span className="text-xs font-bold text-amber-300 light:text-slate-200 truncate block mt-0.5">
            {secondarySpec}
          </span>
        </div>
        <div className="min-w-0">
          <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 light:text-slate-400 block">
            Reserva
          </span>
          <span className="text-xs font-semibold text-neutral-200 light:text-slate-200 truncate block mt-0.5">
            Inmediata
          </span>
        </div>
        <div className="min-w-0">
          <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 light:text-slate-400 block">
            Estado
          </span>
          <span className="text-xs font-semibold text-emerald-400 light:text-emerald-300 truncate block mt-0.5">
            Disponible Hoy
          </span>
        </div>
      </div>
    </div>
  )

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      className={`w-full h-full text-left relative overflow-hidden rounded-3xl border bg-gradient-to-br from-[#141318] via-[#0B0C12] to-[#07080C] light:bg-[#0F172A] light:bg-none transition duration-300 cursor-pointer flex flex-col justify-between ${
        isSelected
          ? 'border-amber-400/75 ring-1 ring-amber-400/40 shadow-2xl shadow-amber-500/10 light:border-slate-300/90 light:ring-2 light:ring-slate-900/20 light:shadow-[0_24px_48px_-20px_rgba(15,23,42,0.45)]'
          : 'border-white/[0.1] opacity-85 hover:opacity-100 hover:border-amber-400/40 light:border-slate-300/90 light:opacity-100 light:hover:border-slate-400 light:shadow-[0_24px_48px_-20px_rgba(15,23,42,0.45)]'
      }`}
    >
      {/* Halo dorado trasero + haces diagonales (Dark Mode) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none light:hidden"
        style={{
          background: isSelected
            ? 'radial-gradient(circle at 50% 35%, rgba(245, 158, 11, 0.24), transparent 62%)'
            : 'radial-gradient(circle at 50% 35%, rgba(245, 158, 11, 0.12), transparent 58%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -left-14 -top-10 bottom-0 w-56 pointer-events-none opacity-20 rotate-12 bg-gradient-to-r from-transparent via-amber-300/25 to-transparent light:hidden"
      />
      <div
        aria-hidden="true"
        className="absolute left-24 -top-10 bottom-0 w-36 pointer-events-none opacity-10 -rotate-12 bg-gradient-to-r from-transparent via-amber-200/20 to-transparent light:hidden"
      />

      {/* Halo platino frío + haces plateados (Light Mode) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none hidden light:block"
        style={{
          background: isSelected
            ? 'radial-gradient(circle at 50% 35%, rgba(226, 232, 240, 0.22), transparent 62%)'
            : 'radial-gradient(circle at 50% 35%, rgba(226, 232, 240, 0.12), transparent 58%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -left-14 -top-10 bottom-0 w-56 pointer-events-none opacity-25 rotate-12 bg-gradient-to-r from-transparent via-white/10 to-transparent hidden light:block"
      />

      {/* MÓVIL: Póster de altura completa con texto e información blur superpuesta */}
      <div className="relative sm:hidden min-h-[430px] w-full flex flex-col justify-between overflow-hidden">
        {/* Escenario de imagen a lo alto de toda la tarjeta */}
        <div className="absolute inset-0 pointer-events-none flex items-start justify-center overflow-hidden">
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center text-[180px] font-black text-amber-500/[0.06] select-none pointer-events-none leading-none"
          >
            {displayInitial}
          </span>

          {heroImage ? (
            isCustomPortrait ? (
              <img
                src={heroImage}
                alt={barber.full_name}
                className="relative z-10 w-full h-full object-contain object-top pt-3 drop-shadow-[0_14px_30px_rgba(0,0,0,0.8)]"
                style={{
                  maskImage:
                    'linear-gradient(to bottom, black 58%, rgba(0,0,0,0.45) 84%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, black 58%, rgba(0,0,0,0.45) 84%, transparent 100%)',
                }}
              />
            ) : (
              <img
                src={heroImage}
                alt={barber.full_name}
                className="relative z-10 w-full h-full object-cover object-top"
              />
            )
          ) : (
            <div className="relative z-10 mt-12 w-36 h-36 rounded-full bg-gradient-to-b from-amber-500/25 via-amber-500/10 to-transparent border-2 border-amber-400/60 light:bg-slate-800 light:bg-none light:border-slate-500 flex items-center justify-center shadow-2xl">
              <span className="text-6xl font-black tracking-tight bg-gradient-to-b from-[#FFF6DC] to-[#F59E0B] bg-clip-text text-transparent light:bg-none light:text-white">
                {displayInitial}
              </span>
            </div>
          )}

          {/* Gradiente inferior para garantizar legibilidad sobre cualquier prenda */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[62%] z-10 bg-gradient-to-t from-[#07080C] via-[#07080C]/80 to-transparent light:from-[#0F172A] light:via-[#0F172A]/85 pointer-events-none"
          />
        </div>

        {/* Fila superior flotante: Rol y Estado */}
        <div className="relative z-20 flex items-center justify-between gap-2 p-3.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-md border border-amber-400/35 text-[10px] font-mono uppercase tracking-widest text-amber-300 light:bg-white/15 light:border-white/25 light:text-white font-semibold">
            {isMaster ? <Crown className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
            <span>{isMaster ? 'Master Barber' : 'Especialista'}</span>
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300 bg-black/55 backdrop-blur-md border border-emerald-500/35 light:bg-emerald-950/75 light:text-emerald-200 light:border-emerald-400/40 px-2 py-0.5 rounded-full font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Disponible</span>
            </span>
            {isSelected ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-300 bg-black/65 backdrop-blur-md border border-amber-400/50 light:bg-white light:text-slate-950 light:border-white px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3 text-amber-400 light:text-slate-950 shrink-0" />
              </span>
            ) : (
              <span className="text-[10px] font-medium text-neutral-200 bg-black/55 backdrop-blur-md border border-white/15 light:bg-white/15 light:text-white light:border-white/25 px-2 py-0.5 rounded-full">
                Tocar
              </span>
            )}
          </div>
        </div>

        {/* Bloque inferior con efecto glass/blur sobre la imagen */}
        <div className="relative z-20 mt-auto p-3.5 space-y-2.5">
          <div>
            <h3 className="text-2xl font-black uppercase tracking-tight leading-none bg-gradient-to-r from-[#FFF6DC] via-[#FDE68A] to-[#F59E0B] bg-clip-text text-transparent light:bg-none light:text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] truncate">
              {barber.full_name}
            </h3>
            {barber.nickname && (
              <p className="text-xs font-mono text-amber-200/90 light:text-slate-300 tracking-wide mt-1 drop-shadow truncate">
                &ldquo;{barber.nickname}&rdquo;
              </p>
            )}
          </div>

          {renderFichaTecnica(true)}

          {extraSpecs.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <Scissors className="w-3.5 h-3.5 text-amber-400/80 light:text-slate-300 shrink-0" />
              {extraSpecs.slice(0, 3).map((spec, idx) => (
                <span
                  key={idx}
                  className="text-[10px] text-neutral-100 bg-black/45 backdrop-blur-sm border border-white/10 light:bg-white/10 light:text-white light:border-white/20 px-2.5 py-0.5 rounded-full"
                >
                  {spec}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ESCRITORIO: Cartelera horizontal en 2 columnas */}
      <div className="relative z-10 hidden sm:grid sm:grid-cols-12 items-end w-full flex-1">
        {/* Izquierda: Escenario de Retrato con Máscara de Desvanecimiento */}
        <div className="sm:col-span-5 relative h-80 flex items-end justify-center overflow-hidden pt-4 px-2">
          {/* Inicial monumental de fondo */}
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center text-[160px] font-black text-amber-500/[0.07] select-none pointer-events-none leading-none"
          >
            {displayInitial}
          </span>

          {heroImage ? (
            isCustomPortrait ? (
              <img
                src={heroImage}
                alt={barber.full_name}
                className="relative z-10 max-h-full w-auto max-w-full object-contain object-bottom transition-all duration-500 drop-shadow-[0_14px_30px_rgba(0,0,0,0.75)]"
                style={{
                  maskImage: 'linear-gradient(to bottom, black 68%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, black 68%, transparent 100%)',
                }}
              />
            ) : (
              <img
                src={heroImage}
                alt={barber.full_name}
                className="relative z-10 w-full h-full object-cover object-top rounded-t-2xl transition-all duration-500"
                style={{
                  maskImage: 'linear-gradient(to bottom, black 64%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, black 64%, transparent 100%)',
                }}
              />
            )
          ) : (
            <div
              className="relative z-10 w-full h-full flex flex-col items-center justify-end pb-8"
              style={{
                maskImage: 'linear-gradient(to bottom, black 65%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, black 65%, transparent 100%)',
              }}
            >
              <div className="w-36 h-36 rounded-full bg-gradient-to-b from-amber-500/25 via-amber-500/10 to-transparent border-2 border-amber-400/60 light:bg-slate-800 light:bg-none light:border-slate-500 flex items-center justify-center shadow-2xl">
                <span className="text-6xl font-black tracking-tight bg-gradient-to-b from-[#FFF6DC] to-[#F59E0B] bg-clip-text text-transparent light:bg-none light:text-white">
                  {displayInitial}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Derecha: Cabecera Editorial & Ficha Técnica */}
        <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-4 min-w-0">
          <div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] font-mono uppercase tracking-widest text-amber-300 light:bg-white/10 light:border-white/20 light:text-white font-semibold">
                {isMaster ? <Crown className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                <span>{isMaster ? 'Master Barber' : 'Especialista'}</span>
              </span>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 light:bg-emerald-950/75 light:text-emerald-200 light:border-emerald-400/40 px-2 py-0.5 rounded-full font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Disponible</span>
                </span>
                {isSelected && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-300 bg-amber-500/15 border border-amber-400/40 light:bg-white light:text-slate-950 light:border-white px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3 text-amber-400 light:text-slate-950 shrink-0" />
                    <span>Seleccionado</span>
                  </span>
                )}
              </div>
            </div>

            <h3 className="mt-2.5 text-3xl font-black uppercase tracking-tight leading-none bg-gradient-to-r from-[#FFF6DC] via-[#FDE68A] to-[#F59E0B] bg-clip-text text-transparent light:bg-none light:text-white truncate">
              {barber.full_name}
            </h3>

            {barber.nickname && (
              <p className="text-xs font-mono text-amber-300/80 light:text-slate-300 tracking-wide mt-1 truncate">
                &ldquo;{barber.nickname}&rdquo;
              </p>
            )}
          </div>

          {renderFichaTecnica(false)}

          {extraSpecs.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <Scissors className="w-3.5 h-3.5 text-amber-400/75 light:text-slate-300 shrink-0" />
              {extraSpecs.map((spec, idx) => (
                <span
                  key={idx}
                  className="text-[10px] text-neutral-200 bg-white/[0.05] border border-white/[0.08] light:bg-white/10 light:text-white light:border-white/20 px-2.5 py-0.5 rounded-full"
                >
                  {spec}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </button>
  )
}

export default function StepBarberSelect({
  barbers,
  selectedBarber,
  onSelectBarber,
  onBack,
  onContinue,
}: StepBarberSelectProps) {
  const sliderRef = useRef<HTMLDivElement | null>(null)
  const slideRefs = useRef<(HTMLDivElement | null)[]>([])
  const [visibleSlideIndex, setVisibleSlideIndex] = useState(0)

  useEffect(() => {
    if (!selectedBarber && barbers.length > 0) {
      onSelectBarber(barbers[0].id)
    }
  }, [selectedBarber, barbers, onSelectBarber])

  const activeIndex = Math.max(
    0,
    barbers.findIndex((b) => b.id === selectedBarber)
  )
  const activeBarber = barbers[activeIndex] || barbers[0] || null

  function handleCycleBarber(direction: -1 | 1) {
    if (barbers.length <= 1) return
    const nextIndex = (activeIndex + direction + barbers.length) % barbers.length
    onSelectBarber(barbers[nextIndex].id)
  }

  function handleSelectMobileBarber(id: string, index: number) {
    onSelectBarber(id)
    setVisibleSlideIndex(index)
    slideRefs.current[index]?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    })
  }

  function handleMobileScroll() {
    const container = sliderRef.current
    if (!container || slideRefs.current.length === 0) return

    const viewportCenter = container.scrollLeft + container.clientWidth / 2
    let closestIdx = 0
    let minDistance = Number.POSITIVE_INFINITY

    slideRefs.current.forEach((slide, idx) => {
      if (!slide) return
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2
      const distance = Math.abs(slideCenter - viewportCenter)
      if (distance < minDistance) {
        minDistance = distance
        closestIdx = idx
      }
    })

    if (closestIdx !== visibleSlideIndex) {
      setVisibleSlideIndex(closestIdx)
    }
  }

  if (!activeBarber) {
    return (
      <div className="space-y-4">
        <div className="p-8 rounded-2xl bg-neutral-900/60 border border-white/[0.08] text-center">
          <p className="text-sm text-neutral-300 font-medium">
            No hay especialistas disponibles en este momento.
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="py-3 px-4 rounded-xl bg-neutral-900 border border-white/5 hover:bg-neutral-800 platinum-surface text-neutral-300 font-medium text-xs inline-flex items-center gap-2 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Atrás</span>
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Elige a tu Especialista</h2>
          <p className="text-xs text-neutral-400 mt-1">
            {barbers.length > 1
              ? 'Desliza y toca la tarjeta del barbero que prefieras'
              : 'Confirma al barbero que atenderá tu servicio'}
          </p>
        </div>

        {/* Flechas de navegación solo en escritorio (en móvil se usa el slider táctil) */}
        {barbers.length > 1 && (
          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleCycleBarber(-1)}
              aria-label="Especialista anterior"
              className="w-8 h-8 rounded-xl bg-white/[0.04] hover:bg-amber-500/15 border border-white/10 hover:border-amber-500/40 platinum-surface text-neutral-300 hover:text-amber-300 flex items-center justify-center transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[11px] font-mono text-neutral-400 px-1.5">
              {activeIndex + 1}/{barbers.length}
            </span>
            <button
              type="button"
              onClick={() => handleCycleBarber(1)}
              aria-label="Siguiente especialista"
              className="w-8 h-8 rounded-xl bg-white/[0.04] hover:bg-amber-500/15 border border-white/10 hover:border-amber-500/40 platinum-surface text-neutral-300 hover:text-amber-300 flex items-center justify-center transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Tira de selección rápida solo en escritorio */}
      {barbers.length > 1 && (
        <div className="hidden sm:flex items-center gap-2 overflow-x-auto pb-1">
          {barbers.map((barber) => {
            const isActive = barber.id === activeBarber.id
            const thumb = barber.avatar_url || barber.portrait_url || null
            const shortLabel = barber.nickname || barber.full_name.split(' ')[0]

            return (
              <button
                key={barber.id}
                type="button"
                onClick={() => onSelectBarber(barber.id)}
                className={`shrink-0 inline-flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-2xl border transition cursor-pointer ${
                  isActive
                    ? 'bg-amber-500/15 border-amber-400/70 ring-1 ring-amber-400/35 text-white shadow-lg shadow-amber-500/10 light:bg-white light:border-slate-900 light:ring-slate-900/15 light:shadow-sm'
                    : 'bg-[#090A0E] border-white/[0.08] platinum-surface text-neutral-400 hover:text-white hover:border-white/20'
                }`}
              >
                <span className="w-8 h-8 rounded-xl bg-neutral-900 border border-white/10 overflow-hidden flex items-center justify-center text-xs font-bold text-amber-400 shrink-0">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={barber.full_name}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    barber.full_name.charAt(0).toUpperCase()
                  )}
                </span>
                <span className="text-xs font-semibold whitespace-nowrap">{shortLabel}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* MÓVIL: Slider táctil horizontal con tarjetas clickeables */}
      <div className="sm:hidden space-y-2.5">
        <div
          ref={sliderRef}
          onScroll={handleMobileScroll}
          className="flex items-stretch gap-3 overflow-x-auto snap-x snap-mandatory pb-2 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {barbers.map((barber, idx) => (
            <div
              key={barber.id}
              ref={(el) => {
                slideRefs.current[idx] = el
              }}
              className={
                barbers.length > 1
                  ? 'w-[86%] shrink-0 snap-center'
                  : 'w-full shrink-0 snap-center'
              }
            >
              <BarberShowcaseCard
                barber={barber}
                isSelected={barber.id === activeBarber.id}
                onClick={() => handleSelectMobileBarber(barber.id, idx)}
              />
            </div>
          ))}
        </div>

        {barbers.length > 1 && (
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[11px] text-neutral-400">
              Desliza y toca una tarjeta para elegir
            </span>
            <div className="flex items-center gap-1.5">
              {barbers.map((barber, idx) => {
                const isFocused = idx === visibleSlideIndex
                return (
                  <button
                    key={barber.id}
                    type="button"
                    aria-label={`Ver especialista ${barber.full_name}`}
                    onClick={() => handleSelectMobileBarber(barber.id, idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      isFocused ? 'w-5 bg-amber-400' : 'w-1.5 bg-white/20 hover:bg-white/40'
                    }`}
                  />
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* ESCRITORIO: Tarjeta protagonista clickeable */}
      <div className="hidden sm:block">
        <BarberShowcaseCard
          barber={activeBarber}
          isSelected={selectedBarber === activeBarber.id}
          onClick={() => onSelectBarber(activeBarber.id)}
        />
      </div>

      <div className="flex items-center gap-3 mt-4">
        <button
          type="button"
          onClick={onBack}
          className="py-3 px-4 rounded-xl bg-neutral-900 border border-white/5 hover:bg-neutral-800 platinum-surface text-neutral-300 font-medium text-xs flex items-center gap-2 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Atrás</span>
        </button>
        <button
          type="button"
          disabled={!selectedBarber}
          onClick={onContinue}
          className="flex-1 py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 platinum-cta text-black font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-30 disabled:cursor-not-allowed shadow-lg shadow-amber-500/10 cursor-pointer"
        >
          <span>Continuar a Horario</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
