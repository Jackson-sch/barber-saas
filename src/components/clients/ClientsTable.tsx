'use client'

import { useMemo } from 'react'
import { createColumnHelper } from '@tanstack/react-table'
import {
  Users,
  Plus,
  MessageCircle,
  Sparkles,
  History,
  Award,
  Edit2,
  Trash2,
  Trophy,
} from 'lucide-react'
import DataTable, { type DataTableFeatures } from '@/components/ui/DataTable'
import { formatPrice } from '@/lib/utils'
import type { ClientWithPreferences } from './ClientsClient'
import type { LoyaltyProgramSettings } from '@/types/database.types'

interface ClientsTableProps {
  filteredClients: ClientWithPreferences[]
  searchQuery: string
  loyaltyProgram: LoyaltyProgramSettings | null
  onOpenCreate: () => void
  onOpenEdit: (client: ClientWithPreferences) => void
  onOpenTechSheet: (client: ClientWithPreferences) => void
  onOpenLoyalty: (client: ClientWithPreferences) => void
  onOpenHistory: (client: ClientWithPreferences) => void
  onDeletePrompt: (client: ClientWithPreferences) => void
}

const columnHelper = createColumnHelper<DataTableFeatures, ClientWithPreferences>()

export default function ClientsTable({
  filteredClients,
  searchQuery,
  loyaltyProgram,
  onOpenCreate,
  onOpenEdit,
  onOpenTechSheet,
  onOpenLoyalty,
  onOpenHistory,
  onDeletePrompt,
}: ClientsTableProps) {
  const columns = useMemo(() => {
    const baseColumns = [
      columnHelper.accessor('full_name', {
        header: 'Cliente',
        cell: (info) => {
          const client = info.row.original
          return (
            <div className="flex items-center gap-3 min-w-[190px]">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-500/20 to-neutral-800 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-xs shrink-0">
                {client.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <span className="font-semibold text-white block truncate max-w-[200px]">
                  {client.full_name}
                </span>
                {client.email && (
                  <span className="text-[11px] text-neutral-500 block truncate max-w-[200px]">
                    {client.email}
                  </span>
                )}
              </div>
            </div>
          )
        },
      }),
      columnHelper.accessor('phone', {
        header: 'Teléfono',
        cell: (info) => {
          const phone = info.getValue() || ''
          const phoneClean = phone.replace(/\D/g, '')
          const waUrl = phoneClean ? `https://wa.me/51${phoneClean}` : null

          return (
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="font-mono text-neutral-200">{phone || '—'}</span>
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition cursor-pointer"
                  title="Abrir WhatsApp"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )
        },
      }),
      columnHelper.accessor('total_visits', {
        header: 'Visitas',
        cell: (info) => {
          const visits = info.getValue() || 0
          return (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-neutral-950 border border-white/[0.07] text-neutral-200 font-mono text-[11px] whitespace-nowrap">
              {visits} {visits === 1 ? 'visita' : 'visitas'}
            </span>
          )
        },
      }),
      columnHelper.accessor((row) => Number(row.total_spent || 0), {
        id: 'total_spent',
        header: 'Gasto Total',
        cell: (info) => (
          <span className="font-mono font-bold text-amber-400 whitespace-nowrap">
            {formatPrice(info.getValue())}
          </span>
        ),
      }),
    ]

    if (loyaltyProgram?.enabled) {
      baseColumns.push(
        columnHelper.accessor((row) => row.loyalty_points || 0, {
          id: 'loyalty_points',
          header: 'Fidelidad',
          cell: (info) => {
            const client = info.row.original
            const isPoints = loyaltyProgram.program_type === 'POINTS'
            const target = isPoints ? loyaltyProgram.target_points : loyaltyProgram.target_visits
            const points = info.getValue()
            const isReady = points >= target

            return (
              <button
                type="button"
                onClick={() => onOpenLoyalty(client)}
                title="Ver tarjeta digital de fidelidad"
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
                  isReady
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                    : 'bg-neutral-950 border-white/[0.08] text-neutral-300 hover:border-amber-500/35'
                }`}
              >
                {isReady ? (
                  <>
                    <Trophy className="w-3 h-3 text-amber-400" />
                    <span>¡Premio!</span>
                  </>
                ) : (
                  <>
                    <Award className="w-3 h-3 text-amber-400" />
                    <span>
                      {points} / {target}
                    </span>
                  </>
                )}
              </button>
            )
          },
        }) as any
      )
    }

    return [
      ...baseColumns,
      columnHelper.display({
        id: 'preferences',
        header: 'Ficha de Estilo',
        enableSorting: false,
        cell: (info) => {
          const prefs = info.row.original.preferences
          const hasPrefs = Boolean(
            prefs?.hair_fade_type || prefs?.hair_guard_number || prefs?.beard_style
          )

          if (!hasPrefs) {
            return <span className="text-[11px] text-neutral-600 italic">Sin preferencias</span>
          }

          return (
            <div className="flex flex-wrap gap-1 max-w-[220px]">
              {prefs?.hair_fade_type && (
                <span className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[10px] font-medium">
                  {prefs.hair_fade_type}
                </span>
              )}
              {prefs?.hair_guard_number && (
                <span className="px-2 py-0.5 rounded-md bg-neutral-950 border border-neutral-800 text-neutral-300 text-[10px]">
                  Peine: {prefs.hair_guard_number}
                </span>
              )}
              {prefs?.beard_style && (
                <span className="px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[10px]">
                  {prefs.beard_style}
                </span>
              )}
            </div>
          )
        },
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Acciones',
        enableSorting: false,
        cell: (info) => {
          const client = info.row.original
          return (
            <div className="flex items-center gap-1 whitespace-nowrap">
              <button
                type="button"
                onClick={() => onOpenTechSheet(client)}
                className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 transition cursor-pointer"
                title="Ficha técnica"
                aria-label={`Ficha técnica de ${client.full_name}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onOpenHistory(client)}
                className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 transition cursor-pointer"
                title="Historial de visitas"
                aria-label={`Historial de ${client.full_name}`}
              >
                <History className="w-3.5 h-3.5 text-amber-400" />
              </button>
              {loyaltyProgram?.enabled && (
                <button
                  type="button"
                  onClick={() => onOpenLoyalty(client)}
                  className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 transition cursor-pointer"
                  title="Fidelidad"
                  aria-label={`Fidelidad de ${client.full_name}`}
                >
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenEdit(client)}
                className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition cursor-pointer"
                title="Editar cliente"
                aria-label={`Editar a ${client.full_name}`}
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeletePrompt(client)}
                className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-400/70 hover:text-red-300 transition cursor-pointer"
                title="Eliminar cliente"
                aria-label={`Eliminar a ${client.full_name}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )
        },
      }),
    ]
  }, [loyaltyProgram, onDeletePrompt, onOpenEdit, onOpenHistory, onOpenLoyalty, onOpenTechSheet])

  const emptyState = (
    <div className="py-16 text-center border border-dashed border-neutral-800 rounded-2xl bg-neutral-900/30">
      <Users className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
      <h3 className="text-sm font-semibold text-white">No se encontraron clientes</h3>
      <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
        {searchQuery
          ? 'Prueba a cambiar tu búsqueda o verificar el número de teléfono.'
          : 'Registra a tus clientes habituales para guardar sus preferencias de corte y contactarlos por WhatsApp.'}
      </p>
      <button
        type="button"
        onClick={onOpenCreate}
        className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>Registrar Primer Cliente</span>
      </button>
    </div>
  )

  return (
    <DataTable
      data={filteredClients}
      columns={columns}
      defaultPageSize={10}
      pageSizeOptions={[10, 20, 30, 50]}
      itemLabel="clientes"
      emptyState={emptyState}
    />
  )
}
