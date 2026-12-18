'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Calendar,
  CreditCard,
  Wallet,
  Users,
  UserCheck,
  Scissors,
  Package,
  Sparkles,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Shield,
  ChevronRight,
  Settings,
  BarChart3,
  User,
  Crown,
} from 'lucide-react'
import { logoutAction } from '@/actions/auth'
import { ThemeToggle } from '@/components/theme/ThemeToggle'

interface TenantSidebarProps {
  slug: string
  org: {
    id: string
    name: string
    slug: string
    trial_ends_at: string | null
    logo_url?: string | null
    primary_color?: string | null
    subscription?: {
      plan_tier: 'TRIAL' | 'STARTER' | 'PRO' | 'ENTERPRISE'
      status: 'TRIAL' | 'ACTIVE' | 'EXPIRED' | 'SUSPENDED'
      current_period_end: string | null
    } | null
  }
  member: {
    id: string
    role: string
    full_name: string
  } | null
  userEmail: string
  isSuperAdmin?: boolean
}

export function TenantSidebar({ slug, org, member, userEmail, isSuperAdmin = false }: TenantSidebarProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  // Estado real del plan y días restantes de suscripción
  const planTier = org.subscription?.plan_tier || 'TRIAL'
  const subStatus = org.subscription?.status || 'TRIAL'
  const periodEndStr = org.subscription?.current_period_end || org.trial_ends_at
  const periodEnds = periodEndStr ? new Date(periodEndStr) : null
  const now = new Date()
  const daysLeft = periodEnds
    ? Math.max(0, Math.ceil((periodEnds.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
    : 0
  const isPaidPlanActive = planTier !== 'TRIAL' && subStatus === 'ACTIVE' && daysLeft > 0
  const planDisplayLabels: Record<string, string> = {
    TRIAL: 'Plan Trial',
    STARTER: 'Plan Starter',
    PRO: 'Plan Pro',
    ENTERPRISE: 'Plan Enterprise',
  }
  const planLabel = planDisplayLabels[planTier] || `Plan ${planTier}`

  const currentRole = isSuperAdmin ? 'OWNER' : member?.role || 'BARBER'
  const canManageAdminModules = currentRole === 'OWNER' || currentRole === 'ADMIN'

  const navGroups = [
    {
      title: 'OPERACIONES',
      items: [
        { href: `/app/${slug}/dashboard`, label: 'Dashboard', icon: LayoutDashboard, roles: ['OWNER', 'ADMIN', 'RECEPTIONIST', 'BARBER'] },
        { href: `/app/${slug}/agenda`, label: 'Agenda & Citas', icon: Calendar, roles: ['OWNER', 'ADMIN', 'RECEPTIONIST', 'BARBER'] },
        { href: `/app/${slug}/pos`, label: 'Punto de Venta POS', icon: CreditCard, roles: ['OWNER', 'ADMIN', 'RECEPTIONIST'] },
        { href: `/app/${slug}/caja`, label: 'Caja & Turnos', icon: Wallet, roles: ['OWNER', 'ADMIN', 'RECEPTIONIST'] },
      ],
    },
    {
      title: 'GESTIÓN & FINANZAS',
      items: [
        { href: `/app/${slug}/reportes`, label: 'Reportes & Finanzas', icon: BarChart3, roles: ['OWNER', 'ADMIN'] },
        { href: `/app/${slug}/clientes`, label: 'Clientes & Fichas', icon: Users, roles: ['OWNER', 'ADMIN', 'RECEPTIONIST', 'BARBER'] },
        { href: `/app/${slug}/barberos`, label: 'Barberos & Comisiones', icon: UserCheck, roles: ['OWNER', 'ADMIN', 'RECEPTIONIST', 'BARBER'] },
        { href: `/app/${slug}/servicios`, label: 'Servicios & Precios', icon: Scissors, roles: ['OWNER', 'ADMIN', 'RECEPTIONIST'] },
        { href: `/app/${slug}/inventario`, label: 'Inventario & Stock', icon: Package, roles: ['OWNER', 'ADMIN', 'RECEPTIONIST'] },
      ],
    },
    {
      title: 'SISTEMA',
      items: [
        { href: `/app/${slug}/perfil`, label: 'Mi Perfil & Seguridad', icon: User, roles: ['OWNER', 'ADMIN', 'RECEPTIONIST', 'BARBER'] },
        { href: `/app/${slug}/suscripcion`, label: 'Mi Suscripción', icon: Sparkles, roles: ['OWNER', 'ADMIN'] },
        { href: `/app/${slug}/configuracion`, label: 'Configuración', icon: Settings, roles: ['OWNER', 'ADMIN'] },
      ],
    },
  ]
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.roles.includes(currentRole)),
    }))
    .filter((group) => group.items.length > 0)

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0D0E15] text-neutral-200 border-r border-white/[0.08] light:bg-[#FAFBFD] light:text-slate-700 light:border-slate-200">
      {/* SuperAdmin Global Navigation Bar */}
      {isSuperAdmin && (
        <div className="p-3 bg-gradient-to-r from-amber-500/20 via-amber-500/10 to-transparent border-b border-amber-500/20 light:bg-slate-100 light:bg-none light:border-slate-200">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-amber-400 light:text-slate-800 uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5" />
              <span>Modo SúperAdmin</span>
            </span>
            <Link
              href="/admin"
              className="px-2 py-1 rounded-md bg-amber-500 hover:bg-amber-400 text-black light:bg-[#0F172A] light:hover:bg-slate-800 light:text-white text-[10px] font-bold transition flex items-center gap-1 shadow-sm"
            >
              <span>← Panel Admin</span>
            </Link>
          </div>
        </div>
      )}

      {/* Barbería Brand Header */}
      <div className="p-4 border-b border-white/[0.08] light:border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/30 flex items-center justify-center text-amber-400 light:bg-white light:bg-none light:border-slate-200 light:text-slate-900 font-bold text-lg shadow-sm overflow-hidden shrink-0">
            {org.logo_url ? (
              <img src={org.logo_url} alt={org.name} className="w-full h-full object-cover" />
            ) : (
              <span>{org.name.charAt(0)}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-white light:text-slate-950 truncate text-sm tracking-tight">{org.name}</h2>
            <div className="flex items-center gap-1 text-[11px] text-amber-400/90 light:text-slate-500 font-medium">
              <Shield className="w-3 h-3 text-amber-400 light:text-slate-500" />
              <span className="capitalize">{member?.role?.toLowerCase() || 'Dueño'}</span>
            </div>
          </div>
        </div>

        {/* Enlace público de reservas */}
        <div className="mt-3">
          <Link
            href={`/reservar/${slug}`}
            target="_blank"
            className="w-full py-2 px-3 rounded-lg bg-[#141620] hover:bg-[#1A1D2B] text-xs text-neutral-300 hover:text-amber-400 light:bg-white light:hover:bg-slate-50 light:border-slate-200 light:text-slate-700 light:hover:text-slate-950 flex items-center justify-between transition border border-white/[0.06] group"
          >
            <span className="truncate">Portal de Citas Online</span>
            <ExternalLink className="w-3.5 h-3.5 text-neutral-500 group-hover:text-amber-400 light:text-slate-400 light:group-hover:text-slate-900 transition" />
          </Link>
        </div>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 p-3 space-y-5 overflow-y-auto">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            <span className="px-3 text-[10px] font-mono tracking-widest text-neutral-500 light:text-slate-400 font-medium uppercase block">
              {group.title}
            </span>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                      isActive
                        ? 'bg-amber-500/10 text-amber-400 font-semibold border border-amber-500/30 shadow-sm shadow-amber-500/5 light:bg-[#0F172A] light:text-white light:border-[#0F172A] light:shadow-sm'
                        : 'text-neutral-400 hover:text-white hover:bg-white/[0.04] light:text-slate-600 light:hover:text-slate-950 light:hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 transition ${
                          isActive
                            ? 'text-amber-400 light:text-white'
                            : 'text-neutral-500 light:text-slate-400'
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>
                    {isActive && <ChevronRight className="w-3.5 h-3.5 text-amber-400 light:text-white" />}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Subscription Status Widget (solo visible para Dueño / Admin) */}
      <div className="p-3 border-t border-white/[0.08] bg-[#0A0B10] light:bg-[#FAFBFD] light:border-slate-200">
        {canManageAdminModules && (
          <div
            className={`p-3 rounded-xl border text-xs ${
              isPaidPlanActive
                ? 'bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border-emerald-500/25 light:bg-slate-50 light:bg-none light:border-slate-200'
                : 'bg-gradient-to-br from-amber-500/10 to-amber-600/5 border-amber-500/20 light:bg-slate-50 light:bg-none light:border-slate-200'
            }`}
          >
            <div
              className={`flex items-center justify-between font-semibold mb-1 ${
                isPaidPlanActive
                  ? 'text-emerald-400 light:text-emerald-600'
                  : 'text-amber-400 light:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{planLabel}</span>
              </div>
              <span
                className={`font-mono text-[11px] px-1.5 py-0.5 rounded ${
                  daysLeft > 0
                    ? isPaidPlanActive
                      ? 'bg-emerald-500/20 text-emerald-300 light:bg-emerald-100 light:text-emerald-700'
                      : 'bg-amber-500/20 text-amber-300 light:bg-slate-200 light:text-slate-800'
                    : 'bg-red-500/20 text-red-300 light:bg-red-100 light:text-red-700'
                }`}
              >
                {daysLeft > 0 ? `${daysLeft}d restantes` : 'Vencido'}
              </span>
            </div>
            <p className="text-neutral-400 light:text-slate-500 text-[11px] leading-relaxed mt-1">
              {isPaidPlanActive
                ? 'Suscripción activa y verificada.'
                : daysLeft > 0
                  ? 'Acceso completo a todos los módulos y funciones.'
                  : 'Renueva tu suscripción para mantener tu cuenta activa.'}
            </p>
            <Link
              href={`/app/${slug}/suscripcion`}
              onClick={() => setMobileOpen(false)}
              className={`mt-2.5 block text-center py-1.5 rounded-lg font-semibold transition text-[11px] border ${
                isPaidPlanActive
                  ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30 light:bg-white light:hover:bg-slate-50 light:text-slate-800 light:border-slate-200'
                  : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/30 light:bg-[#0F172A] light:hover:bg-slate-800 light:text-white light:border-[#0F172A]'
              }`}
            >
              {isPaidPlanActive ? 'Gestionar Suscripción' : 'Activar Plan Anual / Mensual'}
            </Link>
          </div>
        )}

        {/* User profile & Logout */}
        <div className="mt-3 flex items-center justify-between pt-2 border-t border-white/[0.06]">
          <Link
            href={`/app/${slug}/perfil`}
            className="text-xs truncate mr-2 group flex-1 hover:opacity-80 transition"
            title="Ir a Mi Perfil & Seguridad"
          >
            <span className="text-neutral-400 text-[10px] block group-hover:text-amber-400 transition">
              Mi Perfil ↗
            </span>
            <p className="text-neutral-200 font-medium truncate text-xs font-mono">{userEmail}</p>
          </Link>
          <form action={logoutAction.bind(null, slug)}>
            <button
              type="submit"
              title="Cerrar sesión"
              className="p-2 rounded-lg hover:bg-white/[0.06] text-neutral-400 hover:text-red-400 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Topbar with Hamburger */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#0D0E15] border-b border-white/[0.08] light:bg-white light:border-slate-200 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 light:bg-slate-100 light:border-slate-200 light:text-slate-900 font-bold text-sm overflow-hidden shrink-0">
            {org.logo_url ? (
              <img src={org.logo_url} alt={org.name} className="w-full h-full object-cover" />
            ) : (
              <span>{org.name.charAt(0)}</span>
            )}
          </div>
          <span className="font-semibold text-white light:text-slate-950 text-sm truncate">{org.name}</span>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg bg-white/[0.05] border border-white/10 text-neutral-300 hover:text-white light:bg-white light:border-slate-200 light:text-slate-700 light:hover:text-slate-950 transition cursor-pointer"
            aria-label="Abrir menú"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-72 h-full bg-[#0D0E15] shadow-2xl animate-in slide-in-from-left duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col sticky top-0 h-screen">
        {SidebarContent}
      </aside>
    </>
  )
}
