'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { X, Loader2, Calendar, Clock, Check, Coffee, Copy } from 'lucide-react'
import { saveBarberSchedulesAction, type DayScheduleInput } from '@/actions/barbers'
import type { OrganizationMember, BarberSchedule } from '@/types/database.types'

interface BarberScheduleModalProps {
  isOpen: boolean
  onClose: () => void
  member: OrganizationMember | null
  existingSchedules: BarberSchedule[]
  organizationId: string
  slug: string
}

const DAYS_OF_WEEK = [
  { day: 1, name: 'Lunes' },
  { day: 2, name: 'Martes' },
  { day: 3, name: 'Miércoles' },
  { day: 4, name: 'Jueves' },
  { day: 5, name: 'Viernes' },
  { day: 6, name: 'Sábado' },
  { day: 0, name: 'Domingo' },
]

export default function BarberScheduleModal({
  isOpen,
  onClose,
  member,
  existingSchedules,
  organizationId,
  slug,
}: BarberScheduleModalProps) {
  const router = useRouter()
  const [schedules, setSchedules] = useState<DayScheduleInput[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!member) return

    const memberSchedules = existingSchedules.filter((s) => s.member_id === member.id)

    const initial: DayScheduleInput[] = DAYS_OF_WEEK.map(({ day }) => {
      const found = memberSchedules.find((s) => s.day_of_week === day)
      if (found) {
        return {
          day_of_week: day,
          start_time: found.start_time.slice(0, 5),
          end_time: found.end_time.slice(0, 5),
          lunch_start: found.lunch_start ? found.lunch_start.slice(0, 5) : '13:00',
          lunch_end: found.lunch_end ? found.lunch_end.slice(0, 5) : '14:00',
          is_working: found.is_working,
        }
      }
      return {
        day_of_week: day,
        start_time: '09:00',
        end_time: '20:00',
        lunch_start: '13:00',
        lunch_end: '14:00',
        is_working: day !== 0,
      }
    })

    setSchedules(initial)
    setError(null)
    setSaved(false)
  }, [member, existingSchedules, isOpen])

  if (!isOpen || !member) return null

  function handleScheduleChange(index: number, field: keyof DayScheduleInput, value: any) {
    setSchedules((prev) => {
      const copy = [...prev]
      copy[index] = { ...copy[index], [field]: value }
      return copy
    })
    setSaved(false)
  }

  function handleApplyMondayToActive() {
    const monday = schedules.find((s) => s.day_of_week === 1) || schedules[0]
    if (!monday) return

    setSchedules((prev) =>
      prev.map((s) =>
        s.is_working
          ? {
              ...s,
              start_time: monday.start_time,
              end_time: monday.end_time,
              lunch_start: monday.lunch_start,
              lunch_end: monday.lunch_end,
            }
          : s
      )
    )
    setSaved(false)
    toast.success('Horario de Lunes aplicado a los días laborables')
  }

  async function handleSave() {
    if (!member) return
    setLoading(true)
    setError(null)

    // Formatear tiempos con segundos para Postgres TIME
    const formatted = schedules.map((s) => ({
      ...s,
      start_time: s.start_time.length === 5 ? `${s.start_time}:00` : s.start_time,
      end_time: s.end_time.length === 5 ? `${s.end_time}:00` : s.end_time,
      lunch_start: s.lunch_start && s.lunch_start.length === 5 ? `${s.lunch_start}:00` : s.lunch_start,
      lunch_end: s.lunch_end && s.lunch_end.length === 5 ? `${s.lunch_end}:00` : s.lunch_end,
    }))

    const res = await saveBarberSchedulesAction(organizationId, member.id, formatted, slug)

    if (res?.error) {
      setError(res.error)
      setLoading(false)
    } else {
      setSaved(true)
      setLoading(false)
      toast.success('Horario guardado correctamente.')
      router.refresh()
      onClose()
    }
  }

  const workingDaysCount = schedules.filter((s) => s.is_working).length

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#0D0E15] border border-white/[0.1] rounded-3xl shadow-2xl relative max-h-[94vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6">
        {/* Cabecera */}
        <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.08]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-white text-base sm:text-lg tracking-tight truncate">
                Horario de Atención: {member.nickname || member.full_name}
              </h3>
              <p className="text-xs text-neutral-400 truncate">
                Configura días laborables y refrigerio sin afectar otras fechas
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-2 rounded-xl hover:bg-white/[0.06] text-neutral-400 hover:text-white transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
            {error}
          </div>
        )}

        {/* Barra de acción rápida */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 light:bg-slate-100 light:border-slate-200 light:text-slate-800 text-[11px] font-mono font-medium">
            {workingDaysCount} de 7 días laborables
          </span>

          <button
            type="button"
            onClick={handleApplyMondayToActive}
            className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-amber-500/15 border border-white/[0.08] hover:border-amber-500/35 text-neutral-300 hover:text-amber-300 light:bg-white light:border-slate-200 light:text-slate-700 light:hover:bg-slate-100 light:hover:border-slate-300 light:hover:text-slate-950 text-[11px] font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-amber-400" />
            <span>Aplicar Lunes a activos</span>
          </button>
        </div>

        {/* Tabla compacta de 7 días sin scroll en escritorio */}
        <div className="mt-3 rounded-2xl bg-[#090A0E] border border-white/[0.08] divide-y divide-white/[0.06] light:bg-white light:border-slate-200 light:divide-slate-100 overflow-hidden">
          <div className="hidden sm:grid sm:grid-cols-12 items-center gap-3 px-4 py-2 bg-white/[0.02] text-[10px] font-mono uppercase tracking-wider text-neutral-400 light:bg-slate-50 light:text-slate-600">
            <div className="sm:col-span-3">Día</div>
            <div className="sm:col-span-4 flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-amber-400" />
              <span>Jornada</span>
            </div>
            <div className="sm:col-span-5 flex items-center gap-1.5">
              <Coffee className="w-3 h-3 text-neutral-400" />
              <span>Refrigerio</span>
            </div>
          </div>

          {schedules.map((item, idx) => {
            const dayMeta = DAYS_OF_WEEK.find((d) => d.day === item.day_of_week)
            const dayName = dayMeta?.name || ''
            return (
              <div
                key={item.day_of_week}
                className={`px-3.5 sm:px-4 py-2 sm:py-2.5 grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-3 transition ${
                  item.is_working
                    ? 'bg-transparent light:bg-white light:hover:bg-slate-50/70'
                    : 'bg-black/25 opacity-60 light:bg-slate-100 light:opacity-100'
                }`}
              >
                {/* Switch + Nombre del día */}
                <div className="sm:col-span-3 flex items-center justify-between sm:justify-start gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.is_working}
                      aria-label={`Activar o desactivar ${dayName}`}
                      onClick={() => handleScheduleChange(idx, 'is_working', !item.is_working)}
                      className={`relative w-8 h-4.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                        item.is_working
                          ? 'bg-amber-500'
                          : 'bg-neutral-800 border border-white/10 light:bg-slate-300 light:border-slate-400/70'
                      }`}
                    >
                      <span
                        className={`block w-3.5 h-3.5 rounded-full bg-white shadow transition-transform ${
                          item.is_working ? 'translate-x-4' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                    <span
                      onClick={() => handleScheduleChange(idx, 'is_working', !item.is_working)}
                      className={`text-xs font-semibold cursor-pointer select-none ${
                        item.is_working ? 'text-white light:text-slate-900' : 'text-neutral-400 light:text-slate-500'
                      }`}
                    >
                      {dayName}
                    </span>
                  </div>

                  {!item.is_working && (
                    <span className="text-[11px] text-neutral-500 light:text-slate-600 italic sm:hidden">
                      Descanso
                    </span>
                  )}
                </div>

                {item.is_working ? (
                  <>
                    {/* Jornada */}
                    <div className="sm:col-span-4 flex items-center justify-between sm:justify-start gap-1.5">
                      <span className="text-[10px] font-mono uppercase text-neutral-500 sm:hidden">
                        Jornada
                      </span>
                      <div className="flex items-center gap-1.5">
                        <input
                          aria-label={`${dayName} hora de inicio`}
                          type="time"
                          value={item.start_time}
                          onChange={(e) => handleScheduleChange(idx, 'start_time', e.target.value)}
                          className="px-2 py-1 rounded-lg bg-[#0D0E15] border border-white/[0.09] text-white text-xs font-mono [color-scheme:dark] focus:outline-none focus:border-amber-500 light:bg-white light:border-slate-300 light:text-slate-900 light:hover:border-slate-400 light:focus:border-slate-900 light:[color-scheme:light]"
                        />
                        <span className="text-neutral-500 light:text-slate-400 text-xs">–</span>
                        <input
                          aria-label={`${dayName} hora de fin`}
                          type="time"
                          value={item.end_time}
                          onChange={(e) => handleScheduleChange(idx, 'end_time', e.target.value)}
                          className="px-2 py-1 rounded-lg bg-[#0D0E15] border border-white/[0.09] text-white text-xs font-mono [color-scheme:dark] focus:outline-none focus:border-amber-500 light:bg-white light:border-slate-300 light:text-slate-900 light:hover:border-slate-400 light:focus:border-slate-900 light:[color-scheme:light]"
                        />
                      </div>
                    </div>

                    {/* Refrigerio */}
                    <div className="sm:col-span-5 flex items-center justify-between sm:justify-start gap-1.5">
                      <span className="text-[10px] font-mono uppercase text-neutral-500 sm:hidden">
                        Refrigerio
                      </span>
                      <div className="flex items-center gap-1.5">
                        <input
                          aria-label={`${dayName} inicio de refrigerio`}
                          type="time"
                          value={item.lunch_start || '13:00'}
                          onChange={(e) => handleScheduleChange(idx, 'lunch_start', e.target.value)}
                          className="px-2 py-1 rounded-lg bg-[#0D0E15] border border-white/[0.07] text-neutral-300 text-xs font-mono [color-scheme:dark] focus:outline-none focus:border-amber-500 light:bg-slate-50 light:border-slate-300 light:text-slate-700 light:hover:border-slate-400 light:focus:border-slate-900 light:[color-scheme:light]"
                        />
                        <span className="text-neutral-500 light:text-slate-400 text-xs">–</span>
                        <input
                          aria-label={`${dayName} fin de refrigerio`}
                          type="time"
                          value={item.lunch_end || '14:00'}
                          onChange={(e) => handleScheduleChange(idx, 'lunch_end', e.target.value)}
                          className="px-2 py-1 rounded-lg bg-[#0D0E15] border border-white/[0.07] text-neutral-300 text-xs font-mono [color-scheme:dark] focus:outline-none focus:border-amber-500 light:bg-slate-50 light:border-slate-300 light:text-slate-700 light:hover:border-slate-400 light:focus:border-slate-900 light:[color-scheme:light]"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="hidden sm:block sm:col-span-9 text-xs text-neutral-500 light:text-slate-600 italic text-right pr-1">
                    Descanso / Día no laborable
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Pie del modal */}
        <div className="mt-4 pt-4 border-t border-white/[0.08] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs text-neutral-500">
            Las reservas online respetarán este horario.
          </span>
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-neutral-300 light:bg-white light:hover:bg-slate-100 light:border-slate-200 light:text-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs transition flex items-center gap-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : saved ? (
                <Check className="w-3.5 h-3.5" />
              ) : null}
              <span>{saved ? 'Guardado' : 'Guardar Horario'}</span>
            </button>
          </div>
        </div>
        </div>
      </div>
    </div>
  )
}
