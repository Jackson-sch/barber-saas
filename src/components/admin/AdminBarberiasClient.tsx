'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { createColumnHelper } from '@tanstack/react-table'
import {
  Building2,
  Search,
  ExternalLink,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Loader2,
  Pencil,
  Clock,
  LayoutGrid,
  Table2,
} from 'lucide-react'
import { toggleOrganizationStatusAction, approveOrganizationAction } from '@/actions/subscription'
import { formatDateOnly } from '@/lib/utils'
import DataTable, { PaginationBar, type DataTableFeatures } from '@/components/ui/DataTable'
import EditBarberiaModal from './EditBarberiaModal'
import ConfirmModal from '@/components/ui/ConfirmModal'
import ToastContainer, { type ToastMessage } from '@/components/ui/Toast'
import Link from 'next/link'
import type { Organization, OrganizationSubscription } from '@/types/database.types'

const orgColumnHelper = createColumnHelper<DataTableFeatures, OrgWithSubscription>()

function getOrgApprovalStatus(org: OrgWithSubscription): 'PENDING' | 'APPROVED' | 'SUSPENDED' {
  const settings = (typeof org.settings === 'object' && org.settings !== null ? org.settings : {}) as Record<string, any>
  if (!org.is_active && settings.approval_status === 'PENDING') {
    return 'PENDING'
  }
  if (!org.is_active) {
    return 'SUSPENDED'
  }
  return 'APPROVED'
}

export interface OrgWithSubscription extends Organization {
  subscription?: OrganizationSubscription | null
}

interface AdminBarberiasClientProps {
  initialOrgs: OrgWithSubscription[]
}

export default function AdminBarberiasClient({ initialOrgs }: AdminBarberiasClientProps) {
  const [orgs, setOrgs] = useState<OrgWithSubscription[]>(initialOrgs)
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'ACTIVE' | 'SUSPENDED'>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
  const [gridPageIndex, setGridPageIndex] = useState(0)
  const [gridPageSize, setGridPageSize] = useState(9)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [editingOrg, setEditingOrg] = useState<OrgWithSubscription | null>(null)
  const [togglingOrg, setTogglingOrg] = useState<OrgWithSubscription | null>(null)
  const [approvingOrg, setApprovingOrg] = useState<OrgWithSubscription | null>(null)
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  function addToast(type: 'success' | 'error', text: string) {
    setToasts((prev) => [...prev, { id: Math.random().toString(), type, text }])
  }

  function removeToast(id: string) {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  useEffect(() => {
    setOrgs(initialOrgs)
  }, [initialOrgs])

  const pendingCount = orgs.filter((o) => getOrgApprovalStatus(o) === 'PENDING').length
  const activeCount = orgs.filter((o) => o.is_active).length
  const suspendedCount = orgs.filter((o) => getOrgApprovalStatus(o) === 'SUSPENDED').length

  const filteredOrgs = useMemo(() => {
    const q = searchQuery.toLowerCase()
    return orgs.filter((o) => {
      const matchesSearch =
        o.name.toLowerCase().includes(q) ||
        o.slug.toLowerCase().includes(q) ||
        (o.phone && o.phone.includes(q)) ||
        (o.email && o.email.toLowerCase().includes(q))

      if (!matchesSearch) return false

      const status = getOrgApprovalStatus(o)
      if (statusFilter === 'PENDING') return status === 'PENDING'
      if (statusFilter === 'ACTIVE') return o.is_active
      if (statusFilter === 'SUSPENDED') return status === 'SUSPENDED'

      return true
    })
  }, [orgs, searchQuery, statusFilter])

  const gridPageCount = Math.max(1, Math.ceil(filteredOrgs.length / gridPageSize))

  useEffect(() => {
    setGridPageIndex(0)
  }, [statusFilter, searchQuery])

  useEffect(() => {
    if (gridPageIndex >= gridPageCount) {
      setGridPageIndex(Math.max(0, gridPageCount - 1))
    }
  }, [gridPageIndex, gridPageCount])

  const paginatedGridOrgs = useMemo(() => {
    const start = gridPageIndex * gridPageSize
    return filteredOrgs.slice(start, start + gridPageSize)
  }, [filteredOrgs, gridPageIndex, gridPageSize])

  const handleToggleStatus = useCallback((org: OrgWithSubscription) => {
    setTogglingOrg(org)
  }, [])

  const orgTableColumns = useMemo(
    () => [
      orgColumnHelper.accessor('name', {
        header: 'Barbería',
        cell: (info) => {
          const org = info.row.original
          return (
            <div className="flex items-center gap-3 min-w-[180px]">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 font-bold text-sm shrink-0">
                {org.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <span className="font-bold text-white text-sm block truncate max-w-[190px]">
                  {org.name}
                </span>
                <span className="text-[11px] text-amber-400 font-mono block truncate">
                  /{org.slug}
                </span>
              </div>
            </div>
          )
        },
      }),
      orgColumnHelper.accessor((row) => row.phone || row.email || '', {
        id: 'contact',
        header: 'Contacto',
        cell: (info) => {
          const org = info.row.original
          return (
            <div className="space-y-0.5 text-[11px] text-neutral-300 min-w-[160px]">
              {org.phone && <div className="font-mono">{org.phone}</div>}
              {org.email && (
                <div className="text-neutral-400 truncate max-w-[190px]">{org.email}</div>
              )}
              {org.city && <div className="text-neutral-500">{org.city}</div>}
              {!org.phone && !org.email && !org.city && (
                <span className="text-neutral-600 italic">Sin contacto</span>
              )}
            </div>
          )
        },
      }),
      orgColumnHelper.accessor((row) => row.subscription?.plan_tier || 'TRIAL', {
        id: 'plan_tier',
        header: 'Plan',
        cell: (info) => {
          const subStatus = info.row.original.subscription?.status || 'TRIAL'
          return (
            <div className="whitespace-nowrap">
              <span className="font-bold text-white block">{info.getValue()}</span>
              <span className="text-[10px] font-mono text-amber-400 uppercase">{subStatus}</span>
            </div>
          )
        },
      }),
      orgColumnHelper.accessor(
        (row) => row.subscription?.current_period_end || row.trial_ends_at,
        {
          id: 'expires_at',
          header: 'Vence',
          cell: (info) => (
            <span
              className="text-neutral-300 font-mono text-xs whitespace-nowrap"
              suppressHydrationWarning
            >
              {formatDateOnly(new Date(info.getValue()))}
            </span>
          ),
        }
      ),
      orgColumnHelper.accessor((row) => getOrgApprovalStatus(row), {
        id: 'approval_status',
        header: 'Estado',
        cell: (info) => {
          const status = info.getValue()
          if (status === 'PENDING') {
            return (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 inline-flex items-center gap-1 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                Pendiente
              </span>
            )
          }
          if (status === 'APPROVED') {
            return (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 whitespace-nowrap">
                Activa
              </span>
            )
          }
          return (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/15 text-red-400 border border-red-500/30 whitespace-nowrap">
              Suspendida
            </span>
          )
        },
      }),
      orgColumnHelper.display({
        id: 'actions',
        header: 'Acciones',
        enableSorting: false,
        cell: (info) => {
          const org = info.row.original
          const approvalStatus = getOrgApprovalStatus(org)
          const isProcessing = loadingId === org.id

          return (
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <Link
                href={`/reservar/${org.slug}`}
                target="_blank"
                className="text-xs text-amber-400 hover:text-amber-300 transition inline-flex items-center gap-1 font-semibold py-1.5 px-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25"
              >
                <span>Portal</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
              <button
                type="button"
                onClick={() => setEditingOrg(org)}
                className="py-1.5 px-2.5 rounded-xl text-xs font-semibold bg-white/[0.05] hover:bg-white/[0.1] text-neutral-200 border border-white/[0.08] transition cursor-pointer inline-flex items-center gap-1.5"
              >
                <Pencil className="w-3 h-3 text-amber-400" />
                <span>Editar</span>
              </button>
              {approvalStatus === 'PENDING' ? (
                <button
                  type="button"
                  onClick={() => setApprovingOrg(org)}
                  disabled={isProcessing}
                  className="py-1.5 px-3 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black transition cursor-pointer disabled:opacity-50 inline-flex items-center gap-1"
                >
                  {isProcessing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>Aprobar</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleToggleStatus(org)}
                  disabled={isProcessing}
                  className={`py-1.5 px-2.5 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50 inline-flex items-center gap-1 ${
                    org.is_active
                      ? 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-black font-bold'
                  }`}
                >
                  {isProcessing && <Loader2 className="w-3 h-3 animate-spin" />}
                  <span>{org.is_active ? 'Suspender' : 'Reactivar'}</span>
                </button>
              )}
            </div>
          )
        },
      }),
    ],
    [handleToggleStatus, loadingId]
  )

  async function handleConfirmToggle() {
    if (!togglingOrg) return
    const newStatus = !togglingOrg.is_active
    setLoadingId(togglingOrg.id)
    const res = await toggleOrganizationStatusAction(togglingOrg.id, newStatus)
    if (res?.error) {
      addToast('error', res.error)
    } else {
      addToast(
        'success',
        newStatus
          ? `Barbería "${togglingOrg.name}" reactivada con éxito.`
          : `Barbería "${togglingOrg.name}" suspendida.`
      )
      setOrgs((prev) =>
        prev.map((item) => (item.id === togglingOrg.id ? { ...item, is_active: newStatus } : item))
      )
    }
    setLoadingId(null)
    setTogglingOrg(null)
  }

  async function handleConfirmApprove() {
    if (!approvingOrg) return
    setLoadingId(approvingOrg.id)
    const res = await approveOrganizationAction(approvingOrg.id)
    if (res?.error) {
      addToast('error', res.error)
    } else {
      addToast('success', res.message || `Barbería "${approvingOrg.name}" aprobada exitosamente.`)
      setOrgs((prev) =>
        prev.map((item) =>
          item.id === approvingOrg.id
            ? {
                ...item,
                is_active: true,
                settings: {
                  ...((typeof item.settings === 'object' && item.settings !== null ? item.settings : {}) as Record<string, any>),
                  approval_status: 'APPROVED',
                  approved_at: new Date().toISOString(),
                },
              }
            : item
        )
      )
    }
    setLoadingId(null)
    setApprovingOrg(null)
  }

  return (
    <div className="space-y-5 max-w-7xl">
      {/* Header + Bento Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <div className="xl:col-span-6 bg-[#0D0E15] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-center">
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Directorio de Barberías (Tenants)
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Supervisa las cuentas de barberías registradas, planes vigentes y control de acceso.
          </p>
        </div>

        <div className="xl:col-span-6 grid grid-cols-3 gap-3">
          <div className="bg-[#0D0E15] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[10px] sm:text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
              Activas
            </span>
            <p className="text-xl sm:text-2xl font-black text-emerald-400 tabular-nums mt-2">
              {activeCount}
            </p>
          </div>
          <div className="bg-[#0D0E15] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[10px] sm:text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
              Por Aprobar
            </span>
            <p className="text-xl sm:text-2xl font-black text-amber-400 tabular-nums mt-2">
              {pendingCount}
            </p>
          </div>
          <div className="bg-[#0D0E15] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[10px] sm:text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
              Suspendidas
            </span>
            <p className="text-xl sm:text-2xl font-black text-red-400 tabular-nums mt-2">
              {suspendedCount}
            </p>
          </div>
        </div>
      </div>

      {/* Unified Filter & Search Bar */}
      <div className="bg-[#0D0E15] border border-white/[0.08] rounded-2xl p-4 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-2 rounded-xl font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
              statusFilter === 'ALL'
                ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                : 'bg-neutral-950 text-neutral-400 hover:text-white border border-white/[0.08]'
            }`}
          >
            <span>Todas</span>
            <span
              className={`px-1.5 py-0.2 rounded text-[10px] font-bold tabular-nums ${
                statusFilter === 'ALL' ? 'bg-black/15 text-black' : 'bg-white/[0.06] text-neutral-300'
              }`}
            >
              {orgs.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('PENDING')}
            className={`px-3 py-2 rounded-xl font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
              statusFilter === 'PENDING'
                ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                : 'bg-neutral-950 text-neutral-400 hover:text-amber-300 border border-white/[0.08]'
            }`}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Pendientes</span>
            <span
              className={`px-1.5 py-0.2 rounded text-[10px] font-bold tabular-nums ${
                statusFilter === 'PENDING'
                  ? 'bg-black/15 text-black'
                  : pendingCount > 0
                  ? 'bg-amber-500 text-black animate-pulse'
                  : 'bg-white/[0.06] text-neutral-300'
              }`}
            >
              {pendingCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('ACTIVE')}
            className={`px-3 py-2 rounded-xl font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
              statusFilter === 'ACTIVE'
                ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                : 'bg-neutral-950 text-neutral-400 hover:text-emerald-300 border border-white/[0.08]'
            }`}
          >
            <span>Activas</span>
            <span
              className={`px-1.5 py-0.2 rounded text-[10px] font-bold tabular-nums ${
                statusFilter === 'ACTIVE'
                  ? 'bg-black/15 text-black'
                  : 'bg-white/[0.06] text-neutral-300'
              }`}
            >
              {activeCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('SUSPENDED')}
            className={`px-3 py-2 rounded-xl font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
              statusFilter === 'SUSPENDED'
                ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                : 'bg-neutral-950 text-neutral-400 hover:text-red-300 border border-white/[0.08]'
            }`}
          >
            <span>Suspendidas</span>
            <span
              className={`px-1.5 py-0.2 rounded text-[10px] font-bold tabular-nums ${
                statusFilter === 'SUSPENDED'
                  ? 'bg-black/15 text-black'
                  : 'bg-white/[0.06] text-neutral-300'
              }`}
            >
              {suspendedCount}
            </span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              aria-label="Buscar por nombre, slug o teléfono"
              type="text"
              placeholder="Buscar por nombre, slug o teléfono..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-neutral-950 border border-white/[0.08] text-white placeholder-neutral-500 text-xs focus:outline-none focus:border-amber-500 transition"
            />
          </div>

          <div
            role="group"
            aria-label="Cambiar vista de barberías"
            className="inline-flex items-center p-1 rounded-xl bg-neutral-950 border border-white/[0.08] self-start sm:self-auto shrink-0"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Tarjetas</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-pressed={viewMode === 'table'}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              <span>Tabla</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tenants View (Grid or TanStack DataTable) */}
      {filteredOrgs.length === 0 ? (
        <div className="py-16 text-center border border-white/[0.08] rounded-2xl bg-[#0D0E15]">
          <Building2 className="w-10 h-10 text-neutral-600 mx-auto mb-2" />
          <p className="text-sm font-semibold text-neutral-300">
            No se encontraron barberías con los filtros seleccionados.
          </p>
        </div>
      ) : viewMode === 'table' ? (
        <DataTable
          data={filteredOrgs}
          columns={orgTableColumns}
          defaultPageSize={10}
          pageSizeOptions={[10, 20, 30, 50]}
          itemLabel="barberías"
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedGridOrgs.map((org) => {
            const sub = org.subscription
            const planTier = sub?.plan_tier || 'TRIAL'
            const subStatus = sub?.status || 'TRIAL'
            const endDate = sub?.current_period_end
              ? new Date(sub.current_period_end)
              : new Date(org.trial_ends_at)
            const isProcessing = loadingId === org.id
            const approvalStatus = getOrgApprovalStatus(org)

            return (
              <div
                key={org.id}
                className="bg-[#0D0E15] border border-white/[0.08] hover:border-white/[0.16] transition rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 font-bold text-base shrink-0">
                        {org.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-white text-sm leading-tight truncate">
                          {org.name}
                        </h3>
                        <span className="text-xs text-amber-400 font-mono truncate block">
                          /{org.slug}
                        </span>
                      </div>
                    </div>

                    {approvalStatus === 'PENDING' ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                        Pendiente
                      </span>
                    ) : org.is_active ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
                        Activa
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/15 text-red-400 border border-red-500/30 shrink-0">
                        Suspendida
                      </span>
                    )}
                  </div>

                  {/* Contact details */}
                  <div className="mt-4 space-y-1.5 text-xs text-neutral-400">
                    {org.phone && (
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                        <span className="font-mono">{org.phone}</span>
                      </div>
                    )}
                    {org.email && (
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                        <span className="truncate">{org.email}</span>
                      </div>
                    )}
                    {org.city && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                        <span className="truncate">{org.city}</span>
                      </div>
                    )}
                  </div>

                  {/* Plan Details */}
                  <div className="mt-4 p-3 rounded-xl bg-neutral-950/90 border border-white/[0.06] text-xs space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-500">Plan Actual:</span>
                      <span className="font-bold text-white">{planTier}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-500">Suscripción:</span>
                      <span className="font-semibold text-amber-400 uppercase">{subStatus}</span>
                    </div>
                    <div className="flex justify-between items-center pt-1 border-t border-white/[0.06] text-[11px]">
                      <span className="text-neutral-500">Vence:</span>
                      <span
                        className="text-neutral-300 font-mono text-[11px]"
                        suppressHydrationWarning
                      >
                        {formatDateOnly(endDate)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-4 pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/reservar/${org.slug}`}
                    target="_blank"
                    className="text-xs text-amber-400 hover:text-amber-300 transition inline-flex items-center gap-1 font-semibold py-1.5 px-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25"
                  >
                    <span>Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingOrg(org)}
                      className="py-1.5 px-2.5 rounded-xl text-xs font-semibold bg-white/[0.05] hover:bg-white/[0.1] text-neutral-200 border border-white/[0.08] transition cursor-pointer flex items-center gap-1.5"
                    >
                      <Pencil className="w-3 h-3 text-amber-400" />
                      <span>Editar</span>
                    </button>

                    {approvalStatus === 'PENDING' ? (
                      <button
                        type="button"
                        onClick={() => setApprovingOrg(org)}
                        disabled={isProcessing}
                        className="py-1.5 px-3 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                      >
                        {isProcessing ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        <span>Aprobar</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(org)}
                        disabled={isProcessing}
                        className={`py-1.5 px-2.5 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50 flex items-center gap-1 ${
                          org.is_active
                            ? 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20'
                            : 'bg-emerald-500 hover:bg-emerald-400 text-black font-bold'
                        }`}
                      >
                        {isProcessing && <Loader2 className="w-3 h-3 animate-spin" />}
                        <span>{org.is_active ? 'Suspender' : 'Reactivar'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
          </div>

          <PaginationBar
            pageIndex={gridPageIndex}
            pageSize={gridPageSize}
            pageCount={gridPageCount}
            totalRows={filteredOrgs.length}
            pageSizeOptions={[6, 9, 12, 24]}
            itemLabel="barberías"
            sizeLabel="Tarjetas:"
            onPageIndexChange={setGridPageIndex}
            onPageSizeChange={(size) => {
              setGridPageSize(size)
              setGridPageIndex(0)
            }}
            className="rounded-2xl border border-white/[0.08]"
          />
        </div>
      )}

      {/* Modal de Edición SuperAdmin */}
      <EditBarberiaModal
        isOpen={!!editingOrg}
        onClose={() => setEditingOrg(null)}
        org={editingOrg}
      />

      {/* Modal de Confirmación Aprobar Barbería */}
      <ConfirmModal
        isOpen={!!approvingOrg}
        onClose={() => setApprovingOrg(null)}
        onConfirm={handleConfirmApprove}
        variant="primary"
        title="Aprobar y Activar Barbería"
        description={`¿Deseas autorizar el acceso y activar la barbería "${approvingOrg?.name}"? Esta acción habilitará el acceso completo para su administrador e iniciará sus 14 días de prueba gratuita.`}
        confirmText="Sí, Aprobar y Activar"
        cancelText="Revisar luego"
        loading={!!loadingId}
        details={
          approvingOrg
            ? [
                { label: 'Barbería', value: approvingOrg.name },
                { label: 'Slug', value: `/${approvingOrg.slug}` },
                { label: 'Teléfono', value: approvingOrg.phone || 'No especificado' },
                { label: 'Email', value: approvingOrg.email || 'No especificado' },
                { label: 'Ciudad', value: approvingOrg.city || 'No especificada' },
              ]
            : undefined
        }
      />

      {/* Modal de Confirmación Suspender/Reactivar */}
      <ConfirmModal
        isOpen={!!togglingOrg}
        onClose={() => setTogglingOrg(null)}
        onConfirm={handleConfirmToggle}
        variant={togglingOrg?.is_active ? 'danger' : 'success'}
        title={togglingOrg?.is_active ? 'Suspender Barbería' : 'Reactivar Barbería'}
        description={
          togglingOrg?.is_active
            ? `¿Estás seguro de suspender "${togglingOrg.name}"? Sus barberos y clientes no podrán acceder ni realizar reservas mientras esté suspendida.`
            : `¿Deseas reactivar el acceso para "${togglingOrg?.name}"? Sus funciones y reservas quedarán disponibles de inmediato.`
        }
        confirmText={togglingOrg?.is_active ? 'Sí, suspender' : 'Sí, reactivar'}
        loading={!!loadingId}
        details={
          togglingOrg
            ? [
                { label: 'Barbería', value: togglingOrg.name },
                { label: 'Slug / URL', value: `/reservar/${togglingOrg.slug}` },
                {
                  label: 'Estado actual',
                  value: togglingOrg.is_active ? (
                    <span className="text-emerald-400 font-semibold">Activa</span>
                  ) : (
                    <span className="text-red-400 font-semibold">Suspendida</span>
                  ),
                },
              ]
            : undefined
        }
      />

      {/* Notificaciones flotantes */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  )
}
