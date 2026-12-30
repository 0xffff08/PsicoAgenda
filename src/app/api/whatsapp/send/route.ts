import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !process.env.PSICOAGENDA_LOGIN_EMAIL || user.email !== process.env.PSICOAGENDA_LOGIN_EMAIL) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  const appointmentId = request.nextUrl.searchParams.get('appointmentId');
  const recipient = (process.env.PSICOAGENDA_WHATSAPP_NUMBER || '').replace(/\D/g, '');
  if (!appointmentId || !recipient || recipient.length < 12 || recipient.length > 13) {
    return NextResponse.redirect(new URL('/dashboard?whatsapp=configure', request.url));
  }

  const { data: appointment } = await supabase
    .from('appointments')
    .select('starts_at, duration_minutes, modality, patients(display_name)')
    .eq('id', appointmentId)
    .eq('owner_id', user.id)
    .single();

  if (!appointment) return NextResponse.redirect(new URL('/dashboard?whatsapp=notfound', request.url));

  const date = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'full', timeStyle: 'short', timeZone: 'America/Fortaleza',
  }).format(new Date(appointment.starts_at));
  const patient = Array.isArray(appointment.patients) ? appointment.patients[0] : appointment.patients;
  const message = `Lembrete de atendimento: ${patient?.display_name ?? 'Paciente'} — ${date}. Duração: ${appointment.duration_minutes} minutos. Modalidade: ${appointment.modality === 'online' ? 'online' : 'presencial'}.`;
  const url = `https://wa.me/${recipient}?text=${encodeURIComponent(message)}`;
  return NextResponse.redirect(url);
}
