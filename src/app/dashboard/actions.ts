'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/login');
}

export async function updateStatus(id: string, status: string) {
  const allowed = ['scheduled', 'attended', 'missed', 'cancelled', 'rescheduled'];
  if (!allowed.includes(status)) throw new Error('Status inválido.');

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Sessão expirada.');

  const { error } = await supabase
    .from('appointments')
    .update({ status })
    .eq('id', id)
    .eq('owner_id', user.id);

  if (error) throw new Error(error.message);
  revalidatePath('/dashboard');
}
