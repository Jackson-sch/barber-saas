'use server'

import { verifyOrgAccess } from '@/lib/tenant'
import { formatPersonName } from '@/lib/utils'
import { revalidatePath } from 'next/cache'

export interface ClientInput {
  id?: string
  organization_id: string
  full_name: string
  phone: string
  email?: string | null
  notes?: string | null
  slug: string
}

export interface ClientPreferencesInput {
  client_id: string
  organization_id: string
  hair_fade_type?: string | null
  hair_guard_number?: string | null
  hair_top_length?: string | null
  beard_style?: string | null
  allergies_notes?: string | null
  favorite_barber_id?: string | null
  slug: string
}

export async function createClientAction(input: ClientInput) {
  if (!input.full_name || !input.phone || !input.organization_id) {
    return { error: 'Nombre y teléfono son obligatorios.' }
  }

  const access = await verifyOrgAccess(input.organization_id)
  if (!access.authorized) return { error: access.error || 'No autorizado' }
  const { supabase } = access

  const phoneClean = input.phone.trim().replace(/\s+/g, '')

  // Verificar si ya existe con este teléfono
  const { data: existing } = await supabase
    .from('clients')
    .select('id')
    .eq('organization_id', input.organization_id)
    .eq('phone', phoneClean)
    .single()

  if (existing) {
    return { error: 'Ya existe un cliente registrado con este número de teléfono.' }
  }

  const { data: client, error } = await supabase
    .from('clients')
    .insert({
      organization_id: input.organization_id,
      full_name: formatPersonName(input.full_name),
      phone: phoneClean,
      email: input.email?.trim() || null,
      notes: input.notes?.trim() || null,
      total_visits: 0,
      total_spent: 0,
    })
    .select('id')
    .single()

  if (error || !client) {
    console.error('Error creating client:', error)
    return { error: 'Error al registrar al cliente.' }
  }

  // Inicializar ficha técnica
  await supabase.from('client_preferences').insert({
    organization_id: input.organization_id,
    client_id: client.id,
  })

  revalidatePath(`/app/${input.slug}/clientes`)
  return { success: true, clientId: client.id }
}

export async function updateClientAction(input: ClientInput) {
  if (!input.id || !input.full_name || !input.phone || !input.organization_id) {
    return { error: 'Datos incompletos para actualizar el cliente.' }
  }

  const access = await verifyOrgAccess(input.organization_id)
  if (!access.authorized) return { error: access.error || 'No autorizado' }
  const { supabase } = access

  const phoneClean = input.phone.trim().replace(/\s+/g, '')

  const { error } = await supabase
    .from('clients')
    .update({
      full_name: formatPersonName(input.full_name),
      phone: phoneClean,
      email: input.email?.trim() || null,
      notes: input.notes?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', input.id)
    .eq('organization_id', input.organization_id)

  if (error) {
    console.error('Error updating client:', error)
    return { error: 'Error al actualizar datos del cliente.' }
  }

  revalidatePath(`/app/${input.slug}/clientes`)
  return { success: true }
}

export async function saveClientPreferencesAction(input: ClientPreferencesInput) {
  const access = await verifyOrgAccess(input.organization_id)
  if (!access.authorized) return { error: access.error || 'No autorizado' }
  const { supabase } = access


  const { error } = await supabase
    .from('client_preferences')
    .upsert(
      {
        organization_id: input.organization_id,
        client_id: input.client_id,
        hair_fade_type: input.hair_fade_type || null,
        hair_guard_number: input.hair_guard_number || null,
        hair_top_length: input.hair_top_length || null,
        beard_style: input.beard_style || null,
        allergies_notes: input.allergies_notes || null,
        favorite_barber_id: input.favorite_barber_id || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'client_id' }
    )

  if (error) {
    console.error('Error saving preferences:', error)
    return { error: 'Error al guardar la ficha técnica.' }
  }

  revalidatePath(`/app/${input.slug}/clientes`)
  return { success: true }
}

export async function deleteClientAction(id: string, organization_id: string, slug: string) {
  const access = await verifyOrgAccess(organization_id, ['OWNER', 'ADMIN'])
  if (!access.authorized) return { error: access.error || 'No autorizado' }
  const { supabase } = access


  const { error } = await supabase
    .from('clients')
    .delete()
    .eq('id', id)
    .eq('organization_id', organization_id)

  if (error) {
    console.error('Error deleting client:', error)
    return { error: 'No se pudo eliminar el cliente (puede tener citas o ventas registradas).' }
  }

  revalidatePath(`/app/${slug}/clientes`)
  return { success: true }
}

export interface AdjustLoyaltyInput {
  clientId: string
  organizationId: string
  pointsDelta: number
  reason: string
  slug: string
}

export async function adjustClientLoyaltyAction(input: AdjustLoyaltyInput) {
  if (!input.clientId || !input.organizationId) {
    return { error: 'Cliente y organización son requeridos.' }
  }

  const access = await verifyOrgAccess(input.organizationId, ['OWNER', 'ADMIN', 'RECEPTIONIST'])
  if (!access.authorized) return { error: access.error || 'No autorizado' }
  const { supabase } = access

  if (input.pointsDelta === 0) {
    return { error: 'El ajuste debe ser distinto de cero.' }
  }

  const { data: client, error: clientErr } = await supabase
    .from('clients')
    .select('loyalty_points, full_name')
    .eq('id', input.clientId)
    .eq('organization_id', input.organizationId)
    .single()

  if (clientErr || !client) {
    return { error: 'Cliente no encontrado.' }
  }

  const currentPoints = client.loyalty_points || 0
  const newPoints = Math.max(0, currentPoints + input.pointsDelta)

  const { error: logErr } = await supabase.from('loyalty_logs').insert({
    organization_id: input.organizationId,
    client_id: input.clientId,
    type: 'MANUAL_ADJUST',
    points_delta: input.pointsDelta,
    reward_description: input.reason.trim() || 'Ajuste manual administrativo',
  })

  if (logErr) {
    console.error('Error inserting loyalty log:', logErr)
    return { error: 'Error al registrar el ajuste de fidelización.' }
  }

  const { error: updateErr } = await supabase
    .from('clients')
    .update({
      loyalty_points: newPoints,
      updated_at: new Date().toISOString(),
    })
    .eq('id', input.clientId)

  if (updateErr) {
    console.error('Error updating client loyalty points:', updateErr)
    return { error: 'Error al actualizar los puntos del cliente.' }
  }

  revalidatePath(`/app/${input.slug}/clientes`)
  revalidatePath(`/app/${input.slug}/pos`)
  return { success: true, newPoints }
}

export async function getClientLoyaltyLogsAction(clientId: string, organizationId: string) {
  const access = await verifyOrgAccess(organizationId)
  if (!access.authorized) return { error: access.error || 'No autorizado' }
  const { supabase } = access


  const { data: logs, error } = await supabase
    .from('loyalty_logs')
    .select('*')
    .eq('client_id', clientId)
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: false })
    .limit(20)

  if (error) {
    console.error('Error fetching loyalty logs:', error)
    return { error: 'Error al consultar historial de fidelización.' }
  }

  return { logs: logs || [] }
}

export interface ClientHistoryItem {
  id: string
  startTime: string
  status: string
  totalPrice: number
  serviceName: string
  barberName: string
  barberNickname?: string | null
  notes?: string | null
}

export interface ClientHistoryResponse {
  appointments: ClientHistoryItem[]
  stats: {
    totalAppointments: number
    completedAppointments: number
    totalSpent: number
    lastVisit: string | null
    favoriteBarber: string | null
  }
}

export async function getClientHistoryAction(
  clientId: string,
  organizationId: string
): Promise<{ error?: string; data?: ClientHistoryResponse }> {
  const access = await verifyOrgAccess(organizationId)
  if (!access.authorized) return { error: access.error || 'No autorizado' }
  const { supabase } = access


  const [{ data: apps, error }, { data: clientRow }] = await Promise.all([
    supabase
      .from('appointments')
      .select(`
        id,
        start_time,
        status,
        total_price,
        notes,
        service:services(name),
        barber:organization_members(full_name, nickname)
      `)
      .eq('client_id', clientId)
      .eq('organization_id', organizationId)
      .order('start_time', { ascending: false })
      .limit(50),
    supabase
      .from('clients')
      .select('total_visits, total_spent, last_visit_at')
      .eq('id', clientId)
      .eq('organization_id', organizationId)
      .maybeSingle(),
  ])

  if (error) {
    console.error('Error fetching client appointments history:', error)
    return { error: 'Error al consultar el historial de citas del cliente.' }
  }

  const appointments: ClientHistoryItem[] = (apps || []).map((a: any) => ({
    id: a.id,
    startTime: a.start_time,
    status: a.status,
    totalPrice: Number(a.total_price || 0),
    serviceName: a.service?.name || 'Servicio',
    barberName: a.barber?.full_name || 'Especialista',
    barberNickname: a.barber?.nickname || null,
    notes: a.notes || null,
  }))

  const completed = appointments.filter((a) => a.status === 'COMPLETED')
  const totalSpent = Number(clientRow?.total_spent || 0)

  const latestCompletedTime = completed[0]?.startTime || null
  const clientLastVisit = clientRow?.last_visit_at || null
  let lastVisit: string | null = null
  if (latestCompletedTime && clientLastVisit) {
    lastVisit =
      new Date(clientLastVisit).getTime() >= new Date(latestCompletedTime).getTime()
        ? clientLastVisit
        : latestCompletedTime
  } else {
    lastVisit = clientLastVisit || latestCompletedTime
  }

  // Calcular barbero favorito solo sobre citas completadas
  const barberCounts: Record<string, number> = {}
  completed.forEach((a) => {
    barberCounts[a.barberName] = (barberCounts[a.barberName] || 0) + 1
  })
  let favoriteBarber: string | null = null
  let maxVisits = 0
  for (const [name, count] of Object.entries(barberCounts)) {
    if (count > maxVisits) {
      maxVisits = count
      favoriteBarber = name
    }
  }

  return {
    data: {
      appointments,
      stats: {
        totalAppointments: appointments.length,
        completedAppointments: completed.length,
        totalSpent,
        lastVisit,
        favoriteBarber,
      },
    },
  }
}

export async function searchGlobalClientsAction(
  organizationId: string,
  query: string
): Promise<{
  error?: string
  clients?: Array<{
    id: string
    full_name: string
    phone: string
    total_visits: number
    loyalty_points: number
  }>
}> {
  const access = await verifyOrgAccess(organizationId)
  if (!access.authorized) return { error: access.error || 'No autorizado' }
  const { supabase } = access

  const cleanQ = (query || '').trim().replace(/[,()]/g, '')

  let req = supabase
    .from('clients')
    .select('id, full_name, phone, total_visits, loyalty_points')
    .eq('organization_id', organizationId)

  if (cleanQ.length >= 1) {
    req = req.or(`full_name.ilike.%${cleanQ}%,phone.ilike.%${cleanQ}%`)
  }

  const { data, error } = await req
    .order('total_visits', { ascending: false })
    .limit(cleanQ.length >= 1 ? 15 : 12)

  if (error) {
    console.error('Error searching clients:', error)
    return { error: 'Error al buscar clientes.' }
  }

  return { clients: data || [] }
}

