import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { signOut, createPatient, createAppointment, updateStatus } from './actions';
import DeletePatientButton from './delete-patient-button';

const statusLabels: Record<string, string> = {
  scheduled: 'Agendado', attended: 'Realizado', missed: 'Faltou',
  cancelled: 'Cancelado', rescheduled: 'Remarcado',
};

function dateLabel(value: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Fortaleza' }).format(new Date(value));
}
function dayLabel(value: string) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', timeZone: 'America/Fortaleza' }).format(new Date(value)).replace('.', '');
}
function timeLabel(value: string) {
  return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Fortaleza' }).format(new Date(value));
}

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [{ data: patients }, { data: appointments }, { count: patientsCount }, { count: appointmentsCount }] = await Promise.all([
    supabase.from('patients').select('id, display_name, phone, email, duration_minutes, active').eq('owner_id', user.id).order('display_name'),
    supabase.from('appointments').select('id, patient_id, starts_at, duration_minutes, modality, status, patients(display_name)').eq('owner_id', user.id).order('starts_at', { ascending: true }).limit(100),
    supabase.from('patients').select('*', { count: 'exact', head: true }).eq('owner_id', user.id),
    supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('owner_id', user.id),
  ]);

  return (
    <main className="dashboard-shell">
      <header className="dashboard-top">
        <a className="brand brand-link" href="/dashboard" aria-label="PsicoAgenda início">
          <div className="brandmark"><span>✳</span></div>
          <div><strong>PsicoAgenda</strong><small>Organização que acolhe.</small></div>
        </a>
        <nav className="dashboard-nav"><a href="#inicio">Visão geral</a><a href="#cadastro">Cadastros</a><a href="#agenda">Agenda</a><a href="#pacientes">Pacientes</a></nav>
        <div className="top-actions"><span className="secure-label"><i/> Ambiente privado</span><form action={signOut}><button className="secondary-btn"><span>↗</span> Sair</button></form></div>
      </header>

      <section className="dashboard-intro" id="inicio">
        <div className="hero-copy">
          <span className="eyebrow">PAINEL DE ORGANIZAÇÃO <span className="eyebrow-dot">✦</span></span>
          <h1 className="heading">Um espaço leve<br/>para cuidar de tudo.</h1>
          <p className="sub">Sua rotina de atendimentos, pacientes e horários reunida em um só lugar.</p>
          <div className="hero-note"><span className="hero-note-icon">♡</span><span>Mais organização para uma rotina com presença.</span></div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
          <div className="art-sun">✳</div><div className="art-card art-card-back"/>
          <div className="art-card art-card-front"><span className="art-card-kicker">SEU TEMPO</span><strong>com<br/>intenção.</strong><span className="art-line"/><small>um dia de cada vez</small></div>
          <span className="art-spark spark-a">✦</span><span className="art-spark spark-b">✧</span>
        </div>
      </section>

      <div className="section-kicker stats-kicker"><span>VISÃO GERAL</span><span className="tiny-rule"/></div>
      <div className="stat-grid">
        <div className="stat stat-patients"><div className="stat-icon">♡</div><div><span className="sub">Pacientes cadastrados</span><strong>{patientsCount ?? 0}</strong><small>na sua base</small></div><span className="stat-watermark">♡</span></div>
        <div className="stat stat-appointments"><div className="stat-icon">◷</div><div><span className="sub">Atendimentos registrados</span><strong>{appointmentsCount ?? 0}</strong><small>na sua agenda</small></div><span className="stat-watermark">◷</span></div>
      </div>

      <div className="section-kicker"><span>COMECE POR AQUI</span><span className="tiny-rule"/></div>
      <section className="workspace-grid" id="cadastro">
        <div className="card workspace-card patient-form-card">
          <div className="form-card-heading"><div className="form-icon patient-icon">♡</div><div><span className="eyebrow">01 / CADASTRO</span><h2 className="section-title">Adicionar paciente</h2><p>Crie um cadastro para organizar os atendimentos.</p></div></div>
          <form action={createPatient}>
            <label className="form-label">Nome para identificação<input name="display_name" required maxLength={100} placeholder="Nome do paciente" /></label>
            <label className="form-label">Telefone <span className="optional">(opcional)</span><input name="phone" type="tel" maxLength={30} placeholder="DDD + número" /></label>
            <label className="form-label">E-mail <span className="optional">(opcional)</span><input name="email" type="email" maxLength={160} placeholder="email@exemplo.com" /></label>
            <label className="form-label">Duração padrão<select name="duration_minutes" defaultValue="50"><option value="30">30 minutos</option><option value="45">45 minutos</option><option value="50">50 minutos</option><option value="60">60 minutos</option><option value="90">90 minutos</option></select></label>
            <button className="btn" type="submit">Salvar paciente <span>→</span></button>
          </form>
        </div>
        <div className="card workspace-card appointment-form-card">
          <div className="form-card-heading"><div className="form-icon appointment-icon">◷</div><div><span className="eyebrow">02 / AGENDA</span><h2 className="section-title">Novo atendimento</h2><p>Reserve um horário e defina os detalhes.</p></div></div>
          <form action={createAppointment}>
            <label className="form-label">Paciente<select name="patient_id" required defaultValue=""><option value="" disabled>Selecione um paciente</option>{(patients ?? []).filter((p: any) => p.active).map((p: any) => <option key={p.id} value={p.id}>{p.display_name}</option>)}</select></label>
            <label className="form-label">Data e horário<input name="starts_at" type="datetime-local" required /></label>
            <label className="form-label">Duração<select name="duration_minutes" defaultValue="50"><option value="30">30 minutos</option><option value="45">45 minutos</option><option value="50">50 minutos</option><option value="60">60 minutos</option><option value="90">90 minutos</option></select></label>
            <label className="form-label">Modalidade<select name="modality"><option value="online">Online</option><option value="in_person">Presencial</option></select></label>
            <button className="btn" type="submit">Agendar horário <span>→</span></button>
          </form>
        </div>
      </section>

      <section className="card list-card agenda-card" id="agenda">
        <div className="list-heading"><div><span className="eyebrow">ACOMPANHAMENTO</span><h2 className="section-title">Sua agenda</h2><p className="list-description">Confira os horários e atualize cada atendimento.</p></div><div className="list-heading-mark">◷</div></div>
        {!appointments?.length ? <div className="empty-state"><span className="empty-illustration">✳</span><strong>Sua agenda começa aqui</strong><p>Quando você criar um atendimento, ele aparecerá nesta lista.</p></div> : <div className="appointment-list">
          {appointments.map((a: any) => <article className="appointment-row" key={a.id}>
            <div className="date-tile"><strong>{dayLabel(a.starts_at)}</strong><span>{timeLabel(a.starts_at)}</span></div>
            <div className="appointment-main"><strong>{a.patients?.display_name ?? 'Paciente'}</strong><span>{a.duration_minutes} min <b>·</b> {a.modality === 'online' ? 'Online' : 'Presencial'}</span><small className={`status status-${a.status}`}>{statusLabels[a.status] ?? a.status}</small></div>
            <div className="appointment-actions">
              <form action={updateStatus}><input type="hidden" name="id" value={a.id}/><select name="status" defaultValue={a.status} aria-label="Status do atendimento"><option value="scheduled">Agendado</option><option value="attended">Realizado</option><option value="missed">Faltou</option><option value="cancelled">Cancelado</option><option value="rescheduled">Remarcado</option></select><button className="secondary-btn" type="submit">Atualizar</button></form>
              <a className="whatsapp-btn" href={`/api/whatsapp/send?appointmentId=${a.id}`}>◉ Lembrete no WhatsApp</a>
            </div>
          </article>)}
        </div>}
      </section>

      <section className="card list-card patients-card" id="pacientes">
        <div className="list-heading"><div><span className="eyebrow">BASE DE CONTATOS</span><h2 className="section-title">Pacientes</h2><p className="list-description">Informações administrativas dos seus cadastros.</p></div><div className="list-heading-mark">♡</div></div>
        {!patients?.length ? <div className="empty-state compact-empty"><span className="empty-illustration">♡</span><strong>Nenhum paciente por enquanto</strong><p>Os cadastros adicionados aparecerão aqui.</p></div> : <div className="patient-list">{patients.map((p: any) => <div className="patient-row" key={p.id}><div className="patient-avatar">{p.display_name?.trim()?.charAt(0)?.toUpperCase() || '•'}</div><strong><a className="patient-record-link" href={`/dashboard/pacientes/${p.id}`}>{p.display_name} · Abrir prontuário →</a></strong><span>{p.phone || 'Telefone não informado'}</span><span>{p.email || 'E-mail não informado'}</span><span className={p.active ? 'patient-active' : 'patient-inactive'}>{p.active ? 'Ativo' : 'Inativo'}</span><DeletePatientButton patientId={p.id} patientName={p.display_name} /></div>)}</div>}
      </section>
      <footer className="dashboard-footer"><span>PsicoAgenda <b>✳</b></span><p>Organização com cuidado, todos os dias.</p><small>Privacidade em primeiro lugar · Prontuários individuais disponíveis em cada cadastro de paciente.</small><small className="powered-by">Desenvolvido por Vitor Silva</small></footer>
    </main>
  );
}
