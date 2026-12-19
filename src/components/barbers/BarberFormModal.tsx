'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  X,
  Loader2,
  UserCheck,
  Shield,
  User,
  Scissors,
  Phone,
  Percent,
  Lock,
  CheckCircle2,
  Crown,
  Camera,
  Upload,
  Trash2,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react'
import { uploadImageWithCloudinary } from '@/lib/cloudinary'
import { createBarberAction, updateBarberAction, type BarberInput } from '@/actions/barbers'
import type { OrganizationMember, CloudinarySettings } from '@/types/database.types'

interface BarberFormModalProps {
  isOpen: boolean
  onClose: () => void
  member?: OrganizationMember | null
  activeMembersCount?: number
  cloudinarySettings?: CloudinarySettings | null
  organizationId: string
  slug: string
}

const ROLE_OPTIONS = [
  { id: 'BARBER' as const, label: 'Barbero', desc: 'Agenda y atención', icon: Scissors },
  { id: 'RECEPTIONIST' as const, label: 'Recepcionista', desc: 'Agenda, POS y Caja', icon: UserCheck },
  { id: 'ADMIN' as const, label: 'Administrador', desc: 'Gestión y reportes', icon: Shield },
  { id: 'OWNER' as const, label: 'Dueño / Socio', desc: 'Control total', icon: Crown },
]

const SPECIALTY_PRESETS = [
  'Low Fade',
  'Taper Fade',
  'Corte Clásico',
  'Arreglo de Barba',
  'Toalla Caliente',
  'Freestyle / Diseños',
]

export default function BarberFormModal({
  isOpen,
  onClose,
  member,
  activeMembersCount = 1,
  cloudinarySettings,
  organizationId,
  slug,
}: BarberFormModalProps) {
  const router = useRouter()
  const avatarInputRef = useRef<HTMLInputElement | null>(null)
  const portraitInputRef = useRef<HTMLInputElement | null>(null)

  const [fullName, setFullName] = useState('')
  const [nickname, setNickname] = useState('')
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState<'OWNER' | 'ADMIN' | 'RECEPTIONIST' | 'BARBER'>('BARBER')
  const [commissionRate, setCommissionRate] = useState('40')
  const [specialtiesText, setSpecialtiesText] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [portraitUrl, setPortraitUrl] = useState<string | null>(null)
  const [uploadingSlot, setUploadingSlot] = useState<'avatar' | 'portrait' | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isOwnerMember = member?.role === 'OWNER'
  const isSoleActiveMember = Boolean(member && activeMembersCount <= 1 && member.is_active)
  const cannotDeactivate = Boolean(isOwnerMember || isSoleActiveMember)

  useEffect(() => {
    if (member) {
      setFullName(member.full_name)
      setNickname(member.nickname || '')
      setPhone(member.phone || '')
      setRole(member.role)
      setCommissionRate(String(member.commission_rate))
      setSpecialtiesText((member.specialties || []).join(', '))
      setIsActive(member.role === 'OWNER' ? true : member.is_active)
      setAvatarUrl(member.avatar_url || null)
      setPortraitUrl(member.portrait_url || null)
    } else {
      setFullName('')
      setNickname('')
      setPhone('')
      setRole('BARBER')
      setCommissionRate('40')
      setSpecialtiesText('Low Fade, Arreglo de Barba, Corte Clásico')
      setIsActive(true)
      setAvatarUrl(null)
      setPortraitUrl(null)
    }
    setUploadingSlot(null)
    setError(null)
  }, [member, isOpen])

  if (!isOpen) return null

  async function handlePhotoUpload(
    slot: 'avatar' | 'portrait',
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setError('Formato no soportado. Usa imágenes PNG, JPG o WEBP.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('La imagen no debe superar los 8MB.')
      return
    }

    setError(null)
    setUploadingSlot(slot)
    try {
      const result = await uploadImageWithCloudinary({
        file,
        settings: cloudinarySettings,
        subFolder: slot === 'avatar' ? 'barbers/avatars' : 'barbers/portraits',
        maxDim: slot === 'avatar' ? 600 : 1100,
        preserveTransparency: true,
      })

      if (slot === 'avatar') {
        setAvatarUrl(result.url)
      } else {
        setPortraitUrl(result.url)
      }

      if (result.provider === 'CLOUDINARY') {
        toast.success(
          slot === 'avatar'
            ? 'Foto de perfil subida a Cloudinary.'
            : 'Foto de cartelera subida a Cloudinary.'
        )
      } else {
        toast.success(
          slot === 'avatar'
            ? 'Foto de perfil optimizada lista para guardar.'
            : 'Foto de cartelera optimizada lista para guardar.'
        )
      }
    } catch {
      setError('No se pudo procesar la imagen seleccionada.')
    } finally {
      setUploadingSlot(null)
    }
  }

  function toggleSpecialtyPreset(preset: string) {
    const current = specialtiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const exists = current.some((s) => s.toLowerCase() === preset.toLowerCase())
    const next = exists
      ? current.filter((s) => s.toLowerCase() !== preset.toLowerCase())
      : [...current, preset]
    setSpecialtiesText(next.join(', '))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const specialties = specialtiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const input: BarberInput = {
      id: member?.id,
      organization_id: organizationId,
      full_name: fullName,
      nickname: nickname || null,
      phone: phone || null,
      avatar_url: avatarUrl,
      portrait_url: portraitUrl,
      role: isOwnerMember ? 'OWNER' : role,
      commission_rate: parseFloat(commissionRate) || 0,
      specialties,
      is_active: cannotDeactivate ? true : isActive,
      slug,
    }

    const res = member ? await updateBarberAction(input) : await createBarberAction(input)

    if (res?.error) {
      setError(res.error)
      setLoading(false)
    } else {
      setLoading(false)
      toast.success(member ? 'Perfil del especialista actualizado.' : 'Especialista registrado.')
      router.refresh()
      onClose()
    }
  }

  const currentSpecialtiesList = specialtiesText
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)

  const previewHeroImage = portraitUrl || avatarUrl
  const previewInitial = (nickname || fullName || 'B').trim().charAt(0).toUpperCase() || 'B'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#0D0E15] border border-white/[0.1] rounded-3xl shadow-2xl relative max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-1 min-h-0 overflow-y-auto p-6 sm:p-7">
        {/* Cabecera */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg tracking-tight">
                {member ? 'Editar Miembro del Staff' : 'Nuevo Barbero / Staff'}
              </h3>
              <p className="text-xs text-neutral-400">
                Configura datos del especialista, rol operativo y porcentaje de comisión
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-2 rounded-xl hover:bg-white/[0.06] text-neutral-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Bloque Estudio Visual: Foto Perfil + Foto Cartelera + Live Preview */}
          <div className="rounded-2xl bg-[#090A0E] border border-white/[0.08] p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-semibold text-white uppercase tracking-wider">
                  Identidad Visual &amp; Cartelera
                </span>
              </div>
              <span className="text-[10px] font-mono text-neutral-400">
                PNG / JPG / WEBP · Máx. 8MB
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
              {/* Controles de subida (7 cols) */}
              <div className="sm:col-span-7 flex flex-col justify-between gap-3">
                {/* 1. Foto de Perfil (avatar_url) */}
                <div className="p-3 rounded-xl bg-[#0D0E15] border border-white/[0.07] flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl bg-neutral-900 border border-white/10 overflow-hidden flex items-center justify-center shrink-0">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt="Foto de perfil"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <User className="w-6 h-6 text-neutral-600" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-bold text-white block">Foto de Perfil</span>
                    <p className="text-[11px] text-neutral-400 leading-snug mt-0.5">
                      Rostro para panel, agenda y miniaturas
                    </p>
                    <div className="flex items-center gap-1.5 mt-2">
                      <input
                        ref={avatarInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => handlePhotoUpload('avatar', e)}
                      />
                      <button
                        type="button"
                        disabled={uploadingSlot !== null}
                        onClick={() => avatarInputRef.current?.click()}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[11px] font-semibold inline-flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
                      >
                        {uploadingSlot === 'avatar' ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Upload className="w-3 h-3" />
                        )}
                        <span>{avatarUrl ? 'Cambiar' : 'Subir'}</span>
                      </button>
                      {avatarUrl && (
                        <button
                          type="button"
                          disabled={uploadingSlot !== null}
                          onClick={() => setAvatarUrl(null)}
                          aria-label="Quitar foto de perfil"
                          className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-red-500/15 border border-white/[0.08] hover:border-red-500/30 text-neutral-400 hover:text-red-400 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Foto Cartelera Opcional (portrait_url) */}
                <div className="p-3 rounded-xl bg-[#0D0E15] border border-white/[0.07] flex items-center gap-3">
                  <div className="w-14 h-[72px] rounded-xl bg-[#07080C] border border-amber-500/20 overflow-hidden flex items-center justify-center shrink-0">
                    {portraitUrl ? (
                      <img
                        src={portraitUrl}
                        alt="Foto cartelera"
                        className="w-full h-full object-contain object-bottom"
                      />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-neutral-600" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-white">Foto Cartelera</span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[9px] font-mono font-semibold uppercase">
                        PNG sin fondo
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-400 leading-snug mt-0.5">
                      Medio cuerpo para /reservar. Si no se sube, usa la foto de perfil.
                    </p>
                    <div className="flex items-center gap-1.5 mt-2">
                      <input
                        ref={portraitInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => handlePhotoUpload('portrait', e)}
                      />
                      <button
                        type="button"
                        disabled={uploadingSlot !== null}
                        onClick={() => portraitInputRef.current?.click()}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[11px] font-semibold inline-flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
                      >
                        {uploadingSlot === 'portrait' ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Upload className="w-3 h-3" />
                        )}
                        <span>{portraitUrl ? 'Cambiar' : 'Subir'}</span>
                      </button>
                      {portraitUrl && (
                        <button
                          type="button"
                          disabled={uploadingSlot !== null}
                          onClick={() => setPortraitUrl(null)}
                          aria-label="Quitar foto de cartelera"
                          className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-red-500/15 border border-white/[0.08] hover:border-red-500/30 text-neutral-400 hover:text-red-400 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Vista previa en vivo estilo La Velada (5 cols) */}
              <div className="sm:col-span-5 rounded-2xl bg-gradient-to-br from-[#161412] via-[#0B0C12] to-[#07080C] light:bg-gradient-to-br light:from-[#0F172A] light:via-[#162033] light:to-[#0B1120] border border-amber-400/30 light:border-slate-700/80 light:shadow-md p-3 relative overflow-hidden flex flex-col justify-between min-h-[188px]">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none light:hidden"
                  style={{
                    background:
                      'radial-gradient(circle at 35% 58%, rgba(245, 158, 11, 0.24), transparent 62%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="hidden light:block absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle at 35% 58%, rgba(226, 232, 240, 0.16), transparent 62%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute -left-6 top-0 bottom-0 w-24 pointer-events-none opacity-20 rotate-12 bg-gradient-to-r from-transparent via-amber-300/25 light:via-white/15 to-transparent"
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-amber-300/90 light:text-slate-300 inline-flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>Vista Cartelera</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-mono border ${
                      portraitUrl
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300 light:bg-emerald-950/75 light:border-emerald-400/40 light:text-emerald-200'
                        : avatarUrl
                          ? 'bg-amber-500/15 border-amber-500/30 text-amber-300 light:bg-white/10 light:border-white/20 light:text-slate-200'
                          : 'bg-white/[0.05] border-white/10 text-neutral-400 light:bg-white/10 light:border-white/20 light:text-slate-300'
                    }`}
                  >
                    {portraitUrl ? 'Cartelera activa' : avatarUrl ? 'Respaldo: perfil' : 'Sin foto'}
                  </span>
                </div>

                <div className="relative z-10 flex items-end gap-3 mt-2 flex-1">
                  <div className="relative w-24 h-28 shrink-0 flex items-end justify-center overflow-hidden">
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 flex items-center justify-center text-6xl font-black text-amber-500/10 light:text-white/[0.06] select-none pointer-events-none"
                    >
                      {previewInitial}
                    </span>
                    {previewHeroImage ? (
                      <img
                        src={previewHeroImage}
                        alt="Vista previa cartelera"
                        className={`relative z-10 w-full h-full ${
                          portraitUrl ? 'object-contain object-bottom' : 'object-cover object-top rounded-t-xl'
                        }`}
                        style={{
                          maskImage: 'linear-gradient(to bottom, black 65%, transparent 100%)',
                          WebkitMaskImage: 'linear-gradient(to bottom, black 65%, transparent 100%)',
                        }}
                      />
                    ) : (
                      <div className="relative z-10 w-16 h-16 mb-3 rounded-full bg-amber-500/15 border border-amber-400/40 light:bg-white/10 light:border-white/25 flex items-center justify-center text-2xl font-black text-amber-300 light:text-white">
                        {previewInitial}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 pb-2">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-amber-400/80 light:text-slate-300 block truncate">
                      {nickname ? `"${nickname}"` : 'Especialista'}
                    </span>
                    <p className="text-sm font-black uppercase tracking-tight leading-tight bg-gradient-to-r from-[#FFF6DC] via-[#FDE68A] to-[#F59E0B] bg-clip-text text-transparent light:bg-none light:text-white truncate">
                      {fullName || 'Nombre del Barbero'}
                    </p>
                    <p className="text-[10px] text-neutral-400 light:text-slate-300 mt-1 truncate">
                      {specialtiesText.split(',')[0]?.trim() || 'Corte & Estilo'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Fila 1: Nombre y Apodo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="barber_full_name"
                className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
              >
                Nombre y Apellido *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="barber_full_name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ej: Carlos Méndez"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#090A0E] border border-white/[0.08] text-white placeholder-neutral-500 text-xs focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="barber_nickname"
                className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
              >
                Apodo o Nombre de Silla
              </label>
              <div className="relative">
                <Scissors className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="barber_nickname"
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Ej: Carlitos Barber"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#090A0E] border border-white/[0.08] text-white placeholder-neutral-500 text-xs focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>
          </div>

          {/* Fila 2: Teléfono y Comisión (2 columnas perfectamente alineadas) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="barber_phone"
                className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
              >
                Teléfono / WhatsApp
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="barber_phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="999 888 777"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#090A0E] border border-white/[0.08] text-white placeholder-neutral-500 text-xs font-mono focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="barber_commission"
                  className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider"
                >
                  Comisión (%) *
                </label>
                <div className="flex items-center gap-1">
                  {['40', '50', '60'].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setCommissionRate(pct)}
                      className={`px-1.5 py-0.2 rounded text-[10px] font-mono border transition cursor-pointer ${
                        commissionRate === pct
                          ? 'bg-amber-500 text-black border-amber-400 font-bold'
                          : 'bg-[#090A0E] text-neutral-400 border-white/[0.08] hover:text-white'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative">
                <Percent className="w-3.5 h-3.5 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="barber_commission"
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  required
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#090A0E] border border-white/[0.08] text-white text-xs font-mono tabular-nums focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>
          </div>

          {/* Fila 3: Rol en el Sistema */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Rol en el Sistema
              </span>
              {isOwnerMember && (
                <span className="text-[11px] text-amber-400 font-mono flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Rol de propietario protegido
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {ROLE_OPTIONS.map((opt) => {
                const Icon = opt.icon
                const isSelected = role === opt.id
                const isDisabled = Boolean(isOwnerMember && opt.id !== 'OWNER')
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => setRole(opt.id)}
                    className={`p-3 rounded-xl border text-left transition flex flex-col justify-between gap-1 ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500 text-white shadow-sm'
                        : isDisabled
                          ? 'bg-[#090A0E]/40 border-white/[0.04] text-neutral-600 cursor-not-allowed'
                          : 'bg-[#090A0E] border-white/[0.08] text-neutral-400 hover:text-white hover:border-white/20 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-amber-400' : 'text-neutral-500'}`} />
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />}
                    </div>
                    <div>
                      <span className="text-xs font-bold block leading-tight">{opt.label}</span>
                      <span className="text-[10px] text-neutral-500 block mt-0.5 leading-tight">
                        {opt.desc}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Fila 4: Especialidades con Chips Rápidos */}
          <div>
            <label
              htmlFor="barber_specialties"
              className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
            >
              Especialidades (Separadas por comas)
            </label>
            <div className="flex items-center gap-1.5 flex-wrap mb-2">
              {SPECIALTY_PRESETS.map((preset) => {
                const active = currentSpecialtiesList.includes(preset.toLowerCase())
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => toggleSpecialtyPreset(preset)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                      active
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 font-semibold light:bg-slate-900 light:border-slate-900 light:text-white'
                        : 'bg-[#090A0E] border-white/[0.07] text-neutral-400 hover:text-white light:bg-white light:border-slate-200 light:text-slate-600 light:hover:border-slate-300 light:hover:text-slate-900'
                    }`}
                  >
                    + {preset}
                  </button>
                )
              })}
            </div>
            <input
              id="barber_specialties"
              type="text"
              value={specialtiesText}
              onChange={(e) => setSpecialtiesText(e.target.value)}
              placeholder="Low Fade, Taper, Arreglo de Barba, Freestyle"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0E] border border-white/[0.08] text-white placeholder-neutral-500 text-xs focus:outline-none focus:border-amber-500 transition"
            />
          </div>

          {/* Fila 5: Estado del Barbero (Protegido si es Dueño o único barbero activo) */}
          <div className="p-3.5 rounded-2xl bg-[#090A0E] border border-white/[0.07] flex items-center justify-between gap-4">
            <div className="flex items-start gap-2.5">
              {cannotDeactivate ? (
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                  <Lock className="w-4 h-4" />
                </div>
              ) : (
                <input
                  type="checkbox"
                  id="isMemberActiveCheck"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded bg-neutral-950 border-neutral-700 text-amber-500 accent-amber-500 light:accent-slate-900 focus:ring-amber-500 w-4 h-4 mt-1 cursor-pointer"
                />
              )}
              <div>
                <label
                  htmlFor={cannotDeactivate ? undefined : 'isMemberActiveCheck'}
                  className={`text-xs font-bold block ${
                    cannotDeactivate ? 'text-amber-300' : 'text-white cursor-pointer'
                  }`}
                >
                  {cannotDeactivate
                    ? isOwnerMember
                      ? 'Propietario Siempre Activo'
                      : 'Único Barbero Activo del Salón'
                    : 'Barbero Activo (Aparece en agenda y reservas online)'}
                </label>
                <p className="text-[11px] text-neutral-400 mt-0.5 leading-relaxed">
                  {cannotDeactivate
                    ? 'El dueño o único barbero activo no puede desactivarse a sí mismo para mantener operativo el panel y el portal de citas.'
                    : 'Si lo desactivas temporalmente, no recibirá nuevas reservas online.'}
                </p>
              </div>
            </div>

            {cannotDeactivate && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold uppercase shrink-0">
                Activo
              </span>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-neutral-300 text-xs font-semibold transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || uploadingSlot !== null}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs transition flex items-center gap-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50 cursor-pointer"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{member ? 'Guardar Cambios' : 'Registrar Barbero'}</span>
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  )
}
