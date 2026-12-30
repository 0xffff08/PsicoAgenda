'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

async function currentUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  return { supabase, user };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/login');
}

export async function createPatient(formData: FormData) {
  const { supabase, user } = await currentUser();
  const display_name = String(formData.get('display_name') || '').trim();
  const phone = String(formData.get('phone') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const duration_minutes = Number(formData.get('duration_minutes') || 50);
  if (!display_name || display_name.length > 100 || ![30,45,50,60,90].includes(duration_minutes)) throw new Error('Confira os dados do paciente.');
  const { error } = await supabase.from('patients').insert({
    owner_id: user.id, display_name, phone: phone || null, email: email || null,
    duration_minutes, active: true,
  });
  if (error) throw new Error('Não foi possível salvar o paciente.');
  revalidatePath('/dashboard');
  redirect('/dashboard?salvo=paciente');
}

export async function createAppointment(formData: FormData) {
  const { supabase, user } = await currentUser();
  const patient_id = String(formData.get('patient_id') || '');
  const localDate = String(formData.get('starts_at') || '');
  const duration_minutes = Number(formData.get('duration_minutes') || 50);
  const modality = String(formData.get('modality') || 'online');
  if (!patient_id || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(localDate) || ![30,45,50,60,90].includes(duration_minutes) || !['online','in_person'].includes(modality)) throw new Error('Confira os dados do atendimento.');
  const starts_at = new Date(localDate + ':00-03:00').toISOString();
  if (Number.isNaN(Date.parse(starts_at))) throw new Error('Data inválida.');
  const { data: patient } = await supabase.from('patients').select('id').eq('id', patient_id).eq('owner_id', user.id).single();
  if (!patient) throw new Error('Paciente não encontrado.');
  const { error } = await supabase.from('appointments').insert({
    owner_id: user.id, patient_id, starts_at, duration_minutes, modality, status: 'scheduled',
  });
  if (error) throw new Error('Não foi possível criar o atendimento.');
  revalidatePath('/dashboard');
  redirect('/dashboard?salvo=atendimento');
}

export async function deletePatient(formData: FormData) {
  const { supabase, user } = await currentUser();
  const id = String(formData.get('id') || '');
  if (!id) throw new Error('Paciente inválido.');

  // Remove os atendimentos vinculados antes do cadastro, sempre limitando ao usuário autenticado.
  const { error: appointmentsError } = await supabase
    .from('appointments')
    .delete()
    .eq('patient_id', id)
    .eq('owner_id', user.id);
  if (appointmentsError) throw new Error('Não foi possível excluir os atendimentos vinculados.');

  const { data, error } = await supabase
    .from('patients')
    .delete()
    .eq('id', id)
    .eq('owner_id', user.id)
    .select('id')
    .maybeSingle();

  if (error || !data) throw new Error('Não foi possível excluir o paciente.');
  revalidatePath('/dashboard');
}

export async function updateStatus(formData: FormData) {
  const { supabase, user } = await currentUser();
  const id = String(formData.get('id') || '');
  const status = String(formData.get('status') || '');
  const allowed = ['scheduled', 'attended', 'missed', 'cancelled', 'rescheduled'];
  if (!id || !allowed.includes(status)) throw new Error('Status inválido.');
  const { error } = await supabase.from('appointments').update({ status }).eq('id', id).eq('owner_id', user.id);
  if (error) throw new Error('Não foi possível atualizar o atendimento.');
  revalidatePath('/dashboard');
}


export async function addPatientNote(formData: FormData) {
  const { supabase, user } = await currentUser();
  const patient_id = String(formData.get('patient_id') || '');
  const note = String(formData.get('note') || '').trim();
  if (!patient_id || !note || note.length > 20000) throw new Error('A observação deve ter entre 1 e 20.000 caracteres.');
  const { data: patient, error: patientError } = await supabase
    .from('patients').select('id').eq('id', patient_id).eq('owner_id', user.id).maybeSingle();
  if (patientError || !patient) throw new Error('Paciente não encontrado ou sem permissão.');
  const { error } = await supabase.from('patient_notes').insert({ patient_id, owner_id: user.id, note });
  if (error) throw new Error('Não foi possível salvar a observação.');
  revalidatePath('/dashboard');
  revalidatePath(`/dashboard/pacientes/${patient_id}`);
  redirect(`/dashboard/pacientes/${patient_id}?salvo=1`);
}
