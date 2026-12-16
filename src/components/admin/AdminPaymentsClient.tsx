'use client'

import { useState, useEffect, useMemo } from 'react'
import { createColumnHelper } from '@tanstack/react-table'
import {
  CheckCircle2,
  XCircle,
  ExternalLink,
  Clock,
  Search,
  Loader2,
  Sparkles,
} from 'lucide-react'
import { formatPrice, formatDateTime } from '@/lib/utils'
import { approvePaymentAction, rejectPaymentAction } from '@/actions/subscription'
import DataTable, { PaginationBar, type DataTableFeatures } from '@/components/ui/DataTable'
import ConfirmModal from '@/components/ui/ConfirmModal'
import ToastContainer, { type ToastMessage } from '@/components/ui/Toast'
import type { SubscriptionPayment, Organization } from '@/types/database.types'

const paymentColumnHelper = createColumnHelper<DataTableFeatures, PaymentWithOrg>()

const STATUS_BADGES: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Pendiente', color: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  APPROVED: { label: 'Aprobado', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  REJECTED: { label: 'Rechazado', color: 'bg-red-500/15 text-red-400 border-red-500/30' },
}

export interface PaymentWithOrg extends SubscriptionPayment {
  organization?: Organization | null
}

interface AdminPaymentsClientProps {
  initialPayments: PaymentWithOrg[]
}

const REJECT_PRESETS = [
  'Captura ilegible o incompleta',
  'El monto abonado no coincide con el plan',
  'Código de operación no encontrado',
]

export default function AdminPaymentsClient({ initialPayments }: AdminPaymentsClientProps) {
  const [payments, setPayments] = useState<PaymentWithOrg[]>(initialPayments)
  const [statusFilter, setStatusFilter] = useState<string>('PENDING')
  const [searchQuery, setSearchQuery] = useState('')
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [approvingPayment, setApprovingPayment] = useState<PaymentWithOrg | null>(null)
  const [rejectingPayment, setRejectingPayment] = useState<PaymentWithOrg | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [mobilePageIndex, setMobilePageIndex] = useState(0)
  const [mobilePageSize, setMobilePageSize] = useState(6)
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  function addToast(type: 'success' | 'error', text: string) {
    setToasts((prev) => [...prev, { id: Math.random().toString(), type, text }])
  }

  function removeToast(id: string) {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  useEffect(() => {
    setPayments(initialPayments)
  }, [initialPayments])

  const pendingCount = payments.filter((p) => p.status === 'PENDING').length
  const approvedCount = payments.filter((p) => p.status === 'APPROVED').length
  const rejectedCount = payments.filter((p) => p.status === 'REJECTED').length
  const approvedTotal = payments
    .filter((p) => p.status === 'APPROVED')
    .reduce((acc, p) => acc + Number(p.amount || 0), 0)

  const filteredPayments = useMemo(() => {
    const q = searchQuery.toLowerCase()
    return payments.filter((p) => {
      const matchesStatus = statusFilter === 'ALL' ? true : p.status === statusFilter
      const orgName = p.organization?.name?.toLowerCase() || ''
      const orgSlug = p.organization?.slug?.toLowerCase() || ''
      const refCode = p.reference_code?.toLowerCase() || ''

      const matchesSearch = orgName.includes(q) || orgSlug.includes(q) || refCode.includes(q)
      return matchesStatus && matchesSearch
    })
  }, [payments, statusFilter, searchQuery])

  const mobilePageCount = Math.max(1, Math.ceil(filteredPayments.length / mobilePageSize))

  useEffect(() => {
    setMobilePageIndex(0)
  }, [statusFilter, searchQuery])

  useEffect(() => {
    if (mobilePageIndex >= mobilePageCount) {
      setMobilePageIndex(Math.max(0, mobilePageCount - 1))
    }
  }, [mobilePageIndex, mobilePageCount])

  const paginatedMobilePayments = useMemo(() => {
    const start = mobilePageIndex * mobilePageSize
    return filteredPayments.slice(start, start + mobilePageSize)
  }, [filteredPayments, mobilePageIndex, mobilePageSize])

  function handleApprove(payment: PaymentWithOrg) {
    setApprovingPayment(payment)
  }

  async function handleConfirmApprove() {
    if (!approvingPayment) return
    setLoadingId(approvingPayment.id)
    const res = await approvePaymentAction(approvingPayment.id)
    if (res?.error) {
      addToast('error', res.error)
    } else {
      addToast('success', `Pago aprobado para "${approvingPayment.organization?.name}". Plan renovado.`)
    }
    setLoadingId(null)
    setApprovingPayment(null)
  }

  async function handleConfirmReject() {
    if (!rejectingPayment) return
    setLoadingId(rejectingPayment.id)
    const res = await rejectPaymentAction(rejectingPayment.id, rejectReason)
    if (res?.error) {
      addToast('error', res.error)
    } else {
      addToast('success', `Comprobante rechazado correctamente.`)
    }
    setLoadingId(null)
    setRejectingPayment(null)
    setRejectReason('')
  }

  const desktopColumns = useMemo(
    () => [
      paymentColumnHelper.accessor((row) => row.organization?.name || 'Barbería', {
        id: 'organization',
        header: 'Barbería',
        cell: (info) => {
          const payment = info.row.original
          return (
            <div className="whitespace-nowrap">
              <div className="font-bold text-white text-sm">
                {payment.organization?.name || 'Barbería'}
              </div>
              <span className="text-[11px] font-mono text-amber-400">
                /{payment.organization?.slug}
              </span>
            </div>
          )
        },
      }),
      paymentColumnHelper.accessor('plan_tier', {
        header: 'Plan / Meses',
        cell: (info) => {
          const payment = info.row.original
          return (
            <div className="whitespace-nowrap">
              <span className="font-semibold text-white">{payment.plan_tier}</span>
              <span className="text-neutral-400 block text-[11px] tabular-nums">
                {payment.months_paid} {payment.months_paid === 1 ? 'mes' : 'meses'}
              </span>
            </div>
          )
        },
      }),
      paymentColumnHelper.accessor((row) => Number(row.amount || 0), {
        id: 'amount',
        header: 'Monto',
        cell: (info) => (
          <span className="font-extrabold text-white text-sm tabular-nums whitespace-nowrap">
            {formatPrice(info.getValue())}
          </span>
        ),
      }),
      paymentColumnHelper.accessor('payment_method', {
        header: 'Método / Ref',
        cell: (info) => {
          const payment = info.row.original
          return (
            <div>
              <span className="font-medium text-white">{payment.payment_method}</span>
              {payment.reference_code && (
                <span className="text-neutral-400 block font-mono text-[11px]">
                  Ref: {payment.reference_code}
                </span>
              )}
              {payment.notes && (
                <span className="text-neutral-500 block text-[10px] italic max-w-[200px] truncate">
                  &ldquo;{payment.notes}&rdquo;
                </span>
              )}
            </div>
          )
        },
      }),
      paymentColumnHelper.display({
        id: 'voucher',
        header: 'Voucher',
        enableSorting: false,
        cell: (info) => (
          <a
            href={info.row.original.voucher_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1.5 rounded-xl bg-neutral-950 border border-white/[0.08] hover:border-amber-500 text-amber-400 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap"
          >
            <span>Ver Comprobante</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ),
      }),
      paymentColumnHelper.accessor('submitted_at', {
        header: 'Fecha',
        cell: (info) => (
          <span className="text-neutral-400 font-mono text-xs whitespace-nowrap" suppressHydrationWarning>
            {formatDateTime(info.getValue())}
          </span>
        ),
      }),
      paymentColumnHelper.accessor('status', {
        header: 'Estado',
        cell: (info) => {
          const payment = info.row.original
          const badge = STATUS_BADGES[payment.status] || STATUS_BADGES.PENDING
          return (
            <div>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold border whitespace-nowrap ${badge.color}`}
              >
                {badge.label}
              </span>
              {payment.rejection_reason && (
                <span className="block text-[10px] text-red-400 mt-1 max-w-xs truncate">
                  Motivo: {payment.rejection_reason}
                </span>
              )}
            </div>
          )
        },
      }),
      paymentColumnHelper.display({
        id: 'actions',
        header: 'Acciones',
        enableSorting: false,
        cell: (info) => {
          const payment = info.row.original
          const isProcessing = loadingId === payment.id
          if (payment.status !== 'PENDING') {
            return <span className="text-neutral-500 text-[11px] italic">Procesado</span>
          }
          return (
            <div className="flex items-center justify-end gap-2 whitespace-nowrap">
              <button
                type="button"
                onClick={() => handleApprove(payment)}
                disabled={isProcessing}
                className="py-1.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                {isProcessing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>Aprobar</span>
              </button>

              <button
                type="button"
                onClick={() => setRejectingPayment(payment)}
                disabled={isProcessing}
                className="py-1.5 px-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-semibold text-xs transition cursor-pointer disabled:opacity-50"
              >
                Rechazar
              </button>
            </div>
          )
        },
      }),
    ],
    [loadingId]
  )

  return (
    <div className="space-y-5 max-w-7xl">
      {/* Header + Bento KPI Strip */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <div className="xl:col-span-6 bg-[#0D0E15] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-center">
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Bandeja de Aprobación de Pagos
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Valida vouchers de Yape, Plin o Transferencias para activar o renovar suscripciones.
          </p>
        </div>

        <div className="xl:col-span-6 grid grid-cols-3 gap-3">
          <div className="bg-[#0D0E15] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[10px] sm:text-[11px] font-semibold text-neutral-400 uppercase tracking-wider flex items-center justify-between">
              <span>Pendientes</span>
              <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            </span>
            <p className="text-xl sm:text-2xl font-black text-amber-400 tabular-nums mt-2">
              {pendingCount}
            </p>
          </div>

          <div className="bg-[#0D0E15] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[10px] sm:text-[11px] font-semibold text-neutral-400 uppercase tracking-wider flex items-center justify-between">
              <span>Aprobados</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            </span>
            <p className="text-xl sm:text-2xl font-black text-emerald-400 tabular-nums mt-2">
              {approvedCount}
            </p>
          </div>

          <div className="bg-[#0D0E15] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[10px] sm:text-[11px] font-semibold text-neutral-400 uppercase tracking-wider flex items-center justify-between">
              <span>Recaudado</span>
              <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            </span>
            <p className="text-base sm:text-xl font-black text-white tabular-nums mt-2 truncate">
              {formatPrice(approvedTotal)}
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar (100% Responsive - No clipping on mobile) */}
      <div className="bg-[#0D0E15] border border-white/[0.08] rounded-2xl p-4 flex flex-col lg:flex-row gap-3 justify-between items-stretch lg:items-center">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          {[
            { id: 'PENDING', label: 'Pendientes', count: pendingCount },
            { id: 'APPROVED', label: 'Aprobados', count: approvedCount },
            { id: 'REJECTED', label: 'Rechazados', count: rejectedCount },
            { id: 'ALL', label: 'Todos', count: payments.length },
          ].map((tab) => {
            const active = statusFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  active
                    ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                    : 'bg-neutral-950 text-neutral-400 hover:text-white border border-white/[0.08]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[10px] font-bold tabular-nums ${
                    active ? 'bg-black/15 text-black' : 'bg-white/[0.06] text-neutral-300'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            aria-label="Buscar por barbería o código"
            type="text"
            placeholder="Buscar por barbería o código..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-neutral-950 border border-white/[0.08] text-white placeholder-neutral-500 text-xs focus:outline-none focus:border-amber-500 transition"
          />
        </div>
      </div>

      {/* Payments Content */}
      {filteredPayments.length === 0 ? (
        <div className="bg-[#0D0E15] border border-white/[0.08] rounded-2xl py-16 text-center">
          <CheckCircle2 className="w-10 h-10 text-neutral-600 mx-auto mb-2" />
          <p className="text-sm font-semibold text-neutral-300">No hay pagos en este estado.</p>
          <p className="text-xs text-neutral-500 mt-0.5">
            Cambia el filtro superior para consultar otros comprobantes.
          </p>
        </div>
      ) : (
        <>
          {/* Vista Móvil y Tablet (< lg): Tarjetas Responsivas Paginadas */}
          <div className="space-y-4 lg:hidden">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paginatedMobilePayments.map((payment) => {
                const badge = STATUS_BADGES[payment.status] || STATUS_BADGES.PENDING
                const dateStr = formatDateTime(payment.submitted_at)
                const isProcessing = loadingId === payment.id

                return (
                  <div
                    key={payment.id}
                    className="bg-[#0D0E15] border border-white/[0.08] rounded-2xl p-4 space-y-3.5 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-bold text-white text-sm truncate">
                            {payment.organization?.name || 'Barbería'}
                          </h3>
                          <span className="text-[11px] font-mono text-amber-400">
                            /{payment.organization?.slug}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border shrink-0 ${badge.color}`}
                        >
                          {badge.label}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-neutral-950/90 border border-white/[0.06] grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[10px] text-neutral-500 uppercase block">
                            Plan & Duración
                          </span>
                          <span className="font-bold text-white">
                            {payment.plan_tier} ({payment.months_paid}m)
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-neutral-500 uppercase block">Monto</span>
                          <span className="font-black text-amber-400 text-sm tabular-nums">
                            {formatPrice(Number(payment.amount))}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-neutral-500 uppercase block">Método</span>
                          <span className="font-semibold text-neutral-200">
                            {payment.payment_method}
                            {payment.reference_code ? ` • #${payment.reference_code}` : ''}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-neutral-500 uppercase block">Fecha</span>
                          <span
                            className="font-mono text-[11px] text-neutral-400"
                            suppressHydrationWarning
                          >
                            {dateStr}
                          </span>
                        </div>
                      </div>

                      {payment.notes && (
                        <p className="text-[11px] text-neutral-400 italic">
                          &ldquo;{payment.notes}&rdquo;
                        </p>
                      )}

                      {payment.rejection_reason && (
                        <p className="text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
                          Motivo: {payment.rejection_reason}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                      <a
                        href={payment.voucher_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 px-3 rounded-xl bg-neutral-950 border border-white/[0.1] hover:border-amber-500 text-amber-400 text-xs font-semibold inline-flex items-center gap-1.5 transition"
                      >
                        <span>Ver Voucher</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      {payment.status === 'PENDING' ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setRejectingPayment(payment)}
                            disabled={isProcessing}
                            className="py-2 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/25 font-semibold text-xs transition cursor-pointer disabled:opacity-50"
                          >
                            Rechazar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApprove(payment)}
                            disabled={isProcessing}
                            className="py-2 px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            {isProcessing ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            <span>Aprobar</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-neutral-500 text-[11px] italic">Procesado</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            <PaginationBar
              pageIndex={mobilePageIndex}
              pageSize={mobilePageSize}
              pageCount={mobilePageCount}
              totalRows={filteredPayments.length}
              pageSizeOptions={[6, 12, 24]}
              itemLabel="pagos"
              sizeLabel="Tarjetas:"
              onPageIndexChange={setMobilePageIndex}
              onPageSizeChange={(size) => {
                setMobilePageSize(size)
                setMobilePageIndex(0)
              }}
              className="rounded-2xl border border-white/[0.08]"
            />
          </div>

          {/* Vista Escritorio (lg+): TanStack DataTable */}
          <div className="hidden lg:block">
            <DataTable
              data={filteredPayments}
              columns={desktopColumns}
              defaultPageSize={10}
              pageSizeOptions={[10, 20, 30, 50]}
              itemLabel="pagos"
            />
          </div>
        </>
      )}

      {/* Modal de Rechazo Moderno */}
      {rejectingPayment && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setRejectingPayment(null)
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div className="w-full max-w-lg bg-[#0D0E15] border border-white/[0.1] rounded-3xl p-6 sm:p-7 shadow-2xl space-y-4 text-left">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center shrink-0">
                <XCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">Rechazar Comprobante de Pago</h3>
                <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                  Selecciona o escribe el motivo del rechazo para informar a{' '}
                  <strong className="text-white">{rejectingPayment.organization?.name}</strong>.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {REJECT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRejectReason(preset)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                    rejectReason === preset
                      ? 'bg-red-500/20 border-red-500/40 text-red-300'
                      : 'bg-neutral-950 border-white/[0.08] text-neutral-400 hover:text-white'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="reject_payment_reason" className="sr-only">
                Motivo del rechazo
              </label>
              <textarea
                id="reject_payment_reason"
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Escribe el motivo del rechazo aquí..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-white/[0.1] text-white placeholder-neutral-500 text-xs focus:outline-none focus:border-red-500 transition resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setRejectingPayment(null)}
                className="py-2.5 px-4 rounded-xl bg-white/[0.05] hover:bg-white/[0.08] text-neutral-300 text-xs font-semibold transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                disabled={!rejectReason.trim() || loadingId === rejectingPayment.id}
                className="py-2.5 px-5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-red-600/20 disabled:opacity-40 cursor-pointer"
              >
                {loadingId === rejectingPayment.id && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                <span>Confirmar Rechazo</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmación de Aprobación */}
      <ConfirmModal
        isOpen={!!approvingPayment}
        onClose={() => setApprovingPayment(null)}
        onConfirm={handleConfirmApprove}
        title="Aprobar Pago de Suscripción"
        description="Al aprobar este comprobante se renovará la suscripción del tenant y se reactivará automáticamente el acceso si estaba suspendido."
        confirmText="Aprobar Pago"
        cancelText="Cancelar"
        variant="success"
        loading={loadingId === approvingPayment?.id}
        details={
          approvingPayment
            ? [
                { label: 'Barbería', value: approvingPayment.organization?.name || 'Barbería' },
                { label: 'Monto a Validar', value: formatPrice(Number(approvingPayment.amount)) },
                {
                  label: 'Plan Solicitado',
                  value: `${approvingPayment.plan_tier} (${approvingPayment.months_paid} mes/es)`,
                },
                { label: 'Método', value: approvingPayment.payment_method },
                ...(approvingPayment.reference_code
                  ? [{ label: 'N° Operación / Ref', value: approvingPayment.reference_code }]
                  : []),
              ]
            : undefined
        }
      />

      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  )
}
