import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { signOut, createPatient, createAppointment, updateStatus } from './actions';

const statusLabels: Record<string, string> = {
  scheduled: 'Agendado', attended: 'Realizado', missed: 'Faltou',
  cancelled: 'Cancelado', rescheduled: 'Remarcado',
};

function dateLabel(value: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Fortaleza' }).format(new Date(value));
}

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !process.env.PSICOAGENDA_LOGIN_EMAIL || user.email !== process.env.PSICOAGENDA_LOGIN_EMAIL) redirect('/login');

  const [{ data: patients }, { data: appointments }, { count: patientsCount }, { count: appointmentsCount }] = await Promise.all([
    supabase.from('patients').select('id, display_name, phone, email, duration_minutes, active').eq('owner_id', user.id).order('display_name'),
    supabase.from('appointments').select('id, patient_id, starts_at, duration_minutes, modality, status, patients(display_name)').eq('owner_id', user.id).order('starts_at', { ascending: true }).limit(100),
    supabase.from('patients').select('*', { count: 'exact', head: true }).eq('owner_id', user.id),
    supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('owner_id', user.id),
  ]);

  return (
    <main className="dashboard-shell">
      <header className="dashboard-top">
        <div className="brand"><div className="brandmark">♡</div><div><strong>PsicoAgenda</strong><small>Seu consultório, com leveza.</small></div></div>
        <form action={signOut}><button className="secondary-btn">Sair</button></form>
      </header>
      <section className="dashboard-intro">
        <span className="eyebrow">SEU ESPAÇO</span><h1 className="heading">Agenda e pacientes ✨</h1>
        <p className="sub">Organize os atendimentos e mantenha os cadastros em um só lugar.</p>
      </section>
      <div className="stat-grid">
        <div className="stat"><span className="sub">Pacientes cadastrados</span><strong>{patientsCount ?? 0}</strong></div>
        <div className="stat"><span className="sub">Atendimentos registrados</span><strong>{appointmentsCount ?? 0}</strong></div>
      </div>
      <section className="workspace-grid">
        <div className="card workspace-card">
          <span className="eyebrow">CADASTRO</span><h2 className="section-title">Novo paciente</h2>
          <form action={createPatient}>
            <label className="form-label">Nome para identificação<input name="display_name" required maxLength={100} placeholder="Nome do paciente" /></label>
            <label className="form-label">Telefone (opcional)<input name="phone" type="tel" maxLength={30} placeholder="DDD + número" /></label>
            <label className="form-label">E-mail (opcional)<input name="email" type="email" maxLength={160} placeholder="email@exemplo.com" /></label>
            <label className="form-label">Duração padrão<select name="duration_minutes" defaultValue="50"><option value="30">30 minutos</option><option value="45">45 minutos</option><option value="50">50 minutos</option><option value="60">60 minutos</option><option value="90">90 minutos</option></select></label>
            <button className="btn" type="submit">Salvar paciente</button>
          </form>
        </div>
        <div className="card workspace-card">
          <span className="eyebrow">AGENDAMENTO</span><h2 className="section-title">Novo atendimento</h2>
          <form action={createAppointment}>
            <label className="form-label">Paciente<select name="patient_id" required defaultValue=""><option value="" disabled>Selecione um paciente</option>{(patients ?? []).filter((p: any) => p.active).map((p: any) => <option key={p.id} value={p.id}>{p.display_name}</option>)}</select></label>
            <label className="form-label">Data e horário<input name="starts_at" type="datetime-local" required /></label>
            <label className="form-label">Duração<select name="duration_minutes" defaultValue="50"><option value="30">30 minutos</option><option value="45">45 minutos</option><option value="50">50 minutos</option><option value="60">60 minutos</option><option value="90">90 minutos</option></select></label>
            <label className="form-label">Modalidade<select name="modality"><option value="online">Online</option><option value="in_person">Presencial</option></select></label>
            <button className="btn" type="submit">Agendar atendimento</button>
          </form>
        </div>
      </section>
      <section className="card list-card">
        <div className="list-heading"><div><span className="eyebrow">ROTINA</span><h2 className="section-title">Agenda</h2></div></div>
        {!appointments?.length ? <p className="sub empty-state">Nenhum atendimento cadastrado ainda.</p> : <div className="appointment-list">
          {appointments.map((a: any) => <article className="appointment-row" key={a.id}>
            <div className="appointment-main"><strong>{a.patients?.display_name ?? 'Paciente'}</strong><span>{dateLabel(a.starts_at)} · {a.duration_minutes} min · {a.modality === 'online' ? 'Online' : 'Presencial'}</span><small className="status">{statusLabels[a.status] ?? a.status}</small></div>
            <div className="appointment-actions">
              <form action={updateStatus}><input type="hidden" name="id" value={a.id}/><select name="status" defaultValue={a.status} aria-label="Status do atendimento"><option value="scheduled">Agendado</option><option value="attended">Realizado</option><option value="missed">Faltou</option><option value="cancelled">Cancelado</option><option value="rescheduled">Remarcado</option></select><button className="secondary-btn" type="submit">Atualizar</button></form>
              <a className="whatsapp-btn" href={`/api/whatsapp/send?appointmentId=${a.id}`}>Abrir lembrete no WhatsApp</a>
            </div>
          </article>)}
        </div>}
      </section>
      <section className="card list-card">
        <span className="eyebrow">CADASTROS</span><h2 className="section-title">Pacientes</h2>
        {!patients?.length ? <p className="sub empty-state">Nenhum paciente cadastrado.</p> : <div className="patient-list">{patients.map((p: any) => <div className="patient-row" key={p.id}><strong>{p.display_name}</strong><span>{p.phone || 'Telefone não informado'}</span><span>{p.email || 'E-mail não informado'}</span></div>)}</div>}
      </section>
      <p className="privacy-note">Cadastre apenas informações administrativas necessárias. Não registre anotações clínicas nesta agenda.</p>
    </main>
  );
}
