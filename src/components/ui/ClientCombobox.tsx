'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronsUpDown, Loader2, Search, User, X } from 'lucide-react'
import { searchGlobalClientsAction } from '@/actions/clients'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export interface ClientComboboxOption {
  id: string
  full_name: string
  phone: string
  total_visits?: number
  loyalty_points?: number
}

interface ClientComboboxProps {
  organizationId: string
  value: string
  selectedClient?: ClientComboboxOption | null
  initialClients?: ClientComboboxOption[]
  onSelect: (client: ClientComboboxOption | null) => void
  placeholder?: string
  disabled?: boolean
}

export function ClientCombobox({
  organizationId,
  value,
  selectedClient = null,
  initialClients = [],
  onSelect,
  placeholder = 'Buscar o seleccionar cliente...',
  disabled = false,
}: ClientComboboxProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<ClientComboboxOption[]>(initialClients.slice(0, 12))
  const [loading, setLoading] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const resolvedSelected = useMemo(() => {
    if (selectedClient && selectedClient.id === value) return selectedClient
    if (!value) return null
    return (
      results.find((c) => c.id === value) ||
      initialClients.find((c) => c.id === value) ||
      null
    )
  }, [selectedClient, value, results, initialClients])

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => {
      inputRef.current?.focus()
    }, 30)
    return () => clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return

    const q = query.trim()
    if (q.length === 0) {
      if (initialClients.length > 0) {
        setResults(initialClients.slice(0, 12))
        setLoading(false)
        setActiveIndex(0)
        return
      }
    }

    let mounted = true
    const timer = setTimeout(async () => {
      setLoading(true)
      const res = await searchGlobalClientsAction(organizationId, q)
      if (!mounted) return
      setResults(res.clients || [])
      setActiveIndex(0)
      setLoading(false)
    }, 220)

    return () => {
      mounted = false
      clearTimeout(timer)
    }
  }, [open, query, organizationId, initialClients])

  function handleChoose(client: ClientComboboxOption) {
    onSelect(client)
    setOpen(false)
    setQuery('')
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation()
    onSelect(null)
    setQuery('')
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      )
    } else if (e.key === 'Enter') {
      if (results[activeIndex]) {
        e.preventDefault()
        handleChoose(results[activeIndex])
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-label="Seleccionar cliente registrado"
          disabled={disabled}
          className={cn(
            'flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#090A0E] px-3 py-2 text-xs text-white transition hover:border-white/[0.18] focus:outline-none focus:border-amber-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer light:bg-white light:border-slate-200 light:text-slate-900 light:hover:border-slate-300 light:focus:border-slate-900'
          )}
        >
          <span className="flex items-center gap-2 min-w-0 flex-1 text-left">
            <User className="w-3.5 h-3.5 shrink-0 text-neutral-500 light:text-slate-400" />
            {resolvedSelected ? (
              <span className="truncate font-medium">
                {resolvedSelected.full_name}{' '}
                <span className="text-neutral-400 light:text-slate-500 font-mono">
                  ({resolvedSelected.phone})
                </span>
              </span>
            ) : (
              <span className="truncate text-neutral-500 light:text-slate-400">
                {placeholder}
              </span>
            )}
          </span>

          <span className="flex items-center gap-1 shrink-0">
            {resolvedSelected && (
              <span
                role="button"
                tabIndex={-1}
                aria-label="Quitar cliente seleccionado"
                onClick={handleClear}
                className="p-0.5 rounded hover:bg-white/10 text-neutral-400 hover:text-white light:hover:bg-slate-100 light:text-slate-400 light:hover:text-slate-700"
              >
                <X className="w-3 h-3" />
              </span>
            )}
            <ChevronsUpDown className="w-3.5 h-3.5 text-neutral-400 light:text-slate-400" />
          </span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={6}
        className="z-[60] w-[var(--radix-popover-trigger-width)] min-w-[260px] p-0 overflow-hidden"
      >
        <div className="flex items-center gap-2 border-b border-white/[0.08] px-3 py-2 light:border-slate-200">
          <Search className="w-3.5 h-3.5 shrink-0 text-neutral-500 light:text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            aria-label="Buscar cliente por nombre o celular"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Buscar por nombre o celular..."
            className="w-full bg-transparent text-xs text-white placeholder-neutral-500 focus:outline-none light:text-slate-900 light:placeholder-slate-400"
          />
          {loading && (
            <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin text-amber-400 light:text-slate-600" />
          )}
        </div>

        <div className="max-h-60 overflow-y-auto p-1">
          {loading && results.length === 0 ? (
            <div className="py-6 text-center text-xs text-neutral-400 light:text-slate-500">
              Buscando clientes...
            </div>
          ) : results.length === 0 ? (
            <div className="py-6 px-3 text-center text-xs text-neutral-400 light:text-slate-500">
              {query.trim()
                ? `Sin resultados para "${query.trim()}".`
                : 'No hay clientes registrados aún.'}
            </div>
          ) : (
            results.map((client, idx) => {
              const isSelected = client.id === value
              const isHighlighted = idx === activeIndex
              return (
                <button
                  key={client.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleChoose(client)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition cursor-pointer',
                    isHighlighted
                      ? 'bg-white/[0.08] text-white light:bg-slate-100 light:text-slate-950'
                      : 'text-neutral-200 hover:bg-white/[0.06] light:text-slate-700 light:hover:bg-slate-50',
                    isSelected && 'font-semibold text-amber-400 light:text-slate-950'
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Check
                      className={cn(
                        'w-3.5 h-3.5 shrink-0 text-amber-400 light:text-slate-950',
                        isSelected ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    <div className="min-w-0">
                      <span className="block truncate">{client.full_name}</span>
                      <span className="block text-[10px] font-mono text-neutral-400 light:text-slate-500">
                        {client.phone}
                      </span>
                    </div>
                  </div>
                  {typeof client.total_visits === 'number' && (
                    <span className="text-[10px] font-mono text-neutral-500 light:text-slate-400 shrink-0">
                      {client.total_visits} vis.
                    </span>
                  )}
                </button>
              )
            })
          )}
        </div>

        <div className="border-t border-white/[0.06] px-3 py-1.5 text-[10px] font-mono text-neutral-500 light:border-slate-100 light:text-slate-400">
          Búsqueda en tiempo real · máx. 15 resultados
        </div>
      </PopoverContent>
    </Popover>
  )
}
