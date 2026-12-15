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

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      className={`w-full h-full text-left relative overflow-hidden rounded-3xl border bg-gradient-to-br from-[#141318] via-[#0B0C12] to-[#07080C] transition duration-300 cursor-pointer flex flex-col justify-between ${
        isSelected
          ? 'border-amber-400/75 ring-1 ring-amber-400/40 shadow-2xl shadow-amber-500/10'
          : 'border-white/[0.1] opacity-85 hover:opacity-100 hover:border-amber-400/40'
      }`}
    >
      {/* Halo dorado trasero + haces diagonales */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isSelected
            ? 'radial-gradient(circle at 26% 52%, rgba(245, 158, 11, 0.24), transparent 58%)'
            : 'radial-gradient(circle at 26% 52%, rgba(245, 158, 11, 0.12), transparent 55%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -left-14 -top-10 bottom-0 w-56 pointer-events-none opacity-20 rotate-12 bg-gradient-to-r from-transparent via-amber-300/25 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute left-24 -top-10 bottom-0 w-36 pointer-events-none opacity-10 -rotate-12 bg-gradient-to-r from-transparent via-amber-200/20 to-transparent"
      />

      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 items-end w-full flex-1">
        {/* Izquierda: Escenario de Retrato con Máscara de Desvanecimiento */}
        <div className="sm:col-span-5 relative h-56 sm:h-80 flex items-end justify-center overflow-hidden pt-4 px-2">
          {/* Inicial monumental de fondo */}
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center text-[130px] sm:text-[160px] font-black text-amber-500/[0.07] select-none pointer-events-none leading-none"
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
              className="relative z-10 w-full h-full flex flex-col items-center justify-end pb-6 sm:pb-8"
              style={{
                maskImage: 'linear-gradient(to bottom, black 65%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, black 65%, transparent 100%)',
              }}
            >
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-gradient-to-b from-amber-500/25 via-amber-500/10 to-transparent border-2 border-amber-400/60 flex items-center justify-center shadow-2xl">
                <span className="text-4xl sm:text-6xl font-black tracking-tight bg-gradient-to-b from-[#FFF6DC] to-[#F59E0B] bg-clip-text text-transparent">
                  {displayInitial}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Derecha: Cabecera Editorial & Ficha Técnica */}
        <div className="sm:col-span-7 p-4 sm:p-6 flex flex-col justify-between gap-3.5 sm:gap-4 min-w-0">
          <div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] font-mono uppercase tracking-widest text-amber-300 font-semibold">
                {isMaster ? <Crown className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                <span>{isMaster ? 'Master Barber' : 'Especialista'}</span>
              </span>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-full font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Disponible</span>
                </span>
                {isSelected ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-300 bg-amber-500/15 border border-amber-400/40 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3 text-amber-400 shrink-0" />
                    <span className="hidden xs:inline sm:inline">Seleccionado</span>
                  </span>
                ) : (
                  <span className="text-[10px] font-medium text-neutral-300 bg-white/[0.06] border border-white/10 px-2 py-0.5 rounded-full sm:hidden">
                    Tocar para elegir
                  </span>
                )}
              </div>
            </div>

            <h3 className="mt-2.5 text-xl sm:text-3xl font-black uppercase tracking-tight leading-none bg-gradient-to-r from-[#FFF6DC] via-[#FDE68A] to-[#F59E0B] bg-clip-text text-transparent truncate">
              {barber.full_name}
            </h3>

            {barber.nickname && (
              <p className="text-xs font-mono text-amber-300/80 tracking-wide mt-1 truncate">
                &ldquo;{barber.nickname}&rdquo;
              </p>
            )}
          </div>

          {/* Recuadro Ficha Técnica estilo Velada */}
          <div className="rounded-2xl bg-[#07080E]/85 border border-amber-500/15 p-3.5 sm:p-4 space-y-2.5 sm:space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
              <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 truncate">
                Ficha Técnica
              </span>
              <span className="text-[10px] font-mono font-bold text-amber-300 uppercase whitespace-nowrap shrink-0">
                {barber.specialties?.length
                  ? `${barber.specialties.length} Técnicas`
                  : 'Activo'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-x-3 sm:gap-x-4 gap-y-2.5 sm:gap-y-3">
              <div className="min-w-0">
                <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-500 block">
                  Especialidad
                </span>
                <span className="text-xs font-bold text-white truncate block mt-0.5">
                  {primarySpec}
                </span>
              </div>
              <div className="min-w-0">
                <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-500 block">
                  Dominio
                </span>
                <span className="text-xs font-bold text-amber-300 truncate block mt-0.5">
                  {secondarySpec}
                </span>
              </div>
              <div className="min-w-0">
                <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-500 block">
                  Reserva
                </span>
                <span className="text-xs font-semibold text-neutral-200 truncate block mt-0.5">
                  Inmediata
                </span>
              </div>
              <div className="min-w-0">
                <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-500 block">
                  Estado
                </span>
                <span className="text-xs font-semibold text-emerald-400 truncate block mt-0.5">
                  Disponible Hoy
                </span>
              </div>
            </div>
          </div>

          {extraSpecs.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <Scissors className="w-3.5 h-3.5 text-amber-400/75 shrink-0" />
              {extraSpecs.map((spec, idx) => (
                <span
                  key={idx}
                  className="text-[10px] text-neutral-200 bg-white/[0.05] border border-white/[0.08] px-2.5 py-0.5 rounded-full"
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
          className="py-3 px-4 rounded-xl bg-neutral-900 border border-white/5 hover:bg-neutral-800 text-neutral-300 font-medium text-xs inline-flex items-center gap-2 transition cursor-pointer"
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
              className="w-8 h-8 rounded-xl bg-white/[0.04] hover:bg-amber-500/15 border border-white/10 hover:border-amber-500/40 text-neutral-300 hover:text-amber-300 flex items-center justify-center transition cursor-pointer"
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
              className="w-8 h-8 rounded-xl bg-white/[0.04] hover:bg-amber-500/15 border border-white/10 hover:border-amber-500/40 text-neutral-300 hover:text-amber-300 flex items-center justify-center transition cursor-pointer"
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
                    ? 'bg-amber-500/15 border-amber-400/70 ring-1 ring-amber-400/35 text-white shadow-lg shadow-amber-500/10'
                    : 'bg-[#090A0E] border-white/[0.08] text-neutral-400 hover:text-white hover:border-white/20'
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
          className="py-3 px-4 rounded-xl bg-neutral-900 border border-white/5 hover:bg-neutral-800 text-neutral-300 font-medium text-xs flex items-center gap-2 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Atrás</span>
        </button>
        <button
          type="button"
          disabled={!selectedBarber}
          onClick={onContinue}
          className="flex-1 py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-30 disabled:cursor-not-allowed shadow-lg shadow-amber-500/10 cursor-pointer"
        >
          <span>Continuar a Horario</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
