import { Search, LayoutGrid, Table2 } from 'lucide-react'

interface ClientsSearchBarProps {
  filteredCount: number
  searchQuery: string
  onSearchChange: (query: string) => void
  viewMode: 'grid' | 'table'
  onViewModeChange: (mode: 'grid' | 'table') => void
}

export default function ClientsSearchBar({
  filteredCount,
  searchQuery,
  onSearchChange,
  viewMode,
  onViewModeChange,
}: ClientsSearchBarProps) {
  return (
    <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <span className="text-xs text-neutral-400 font-medium">
        Mostrando: <strong className="text-white">{filteredCount}</strong> clientes
      </span>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            aria-label="Buscar por nombre o celular..."
            type="text"
            placeholder="Buscar por nombre o celular..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-white placeholder-neutral-500 text-xs focus:outline-none focus:border-amber-500 transition"
          />
        </div>

        {/* Toggle Vista Tarjetas / Tabla */}
        <div
          role="group"
          aria-label="Cambiar modo de visualización"
          className="inline-flex items-center p-1 rounded-lg bg-neutral-950 border border-neutral-800 self-start sm:self-auto shrink-0"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('grid')}
            aria-pressed={viewMode === 'grid'}
            className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer ${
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
            onClick={() => onViewModeChange('table')}
            aria-pressed={viewMode === 'table'}
            className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer ${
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
  )
}
