import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';
const ADMIN_EMAIL = 'admin@psicoagenda.com.br';
const fmtDate = (value: string) => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Fortaleza' }).format(new Date(value));
const fmtDay = (value: string) => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', timeZone: 'America/Fortaleza' }).format(new Date(value)).replace('.', '');
const statusLabel: Record<string,string> = { scheduled: 'Agendado', attended: 'Realizado', missed: 'Faltou', cancelled: 'Cancelado', rescheduled: 'Remarcado' };

export default async function AdminDashboard() {
  const authClient = await createClient();
  const { data: { user } } = await authClient.auth.getUser();
  if (!user) redirect('/login');
  if (user.email?.toLowerCase() !== ADMIN_EMAIL || !user.email_confirmed_at) redirect('/dashboard');

  const admin = createAdminClient();
  const [{ data: usersData, error: usersError }, { data: appointments, error: appointmentsError, count: appointmentCount }, { data: patients, count: patientCount, error: patientsError }, { data: notes, count: noteCount, error: notesError }] = await Promise.all([
    admin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
    admin.from('appointments').select('id, starts_at, duration_minutes, modality, status, created_at', { count: 'exact' }).order('starts_at', { ascending: true }).limit(100),
    admin.from('patients').select('id, display_name, email, owner_id, created_at', { count: 'exact' }).order('display_name', { ascending: true }).limit(2000),
    admin.from('patient_notes').select('id, patient_id, owner_id, note, created_at', { count: 'exact' }).order('created_at', { ascending: false }).limit(5000),
  ]);
  if (usersError || appointmentsError || patientsError || notesError) {
    console.error('Admin dashboard data query failed:', { users: usersError?.message, appointments: appointmentsError?.message, patients: patientsError?.message, notes: notesError?.message });
    throw new Error('Não foi possível carregar os indicadores administrativos. Verifique a chave administrativa do Supabase na Vercel.');
  }

  const users = usersData?.users ?? [];
  const patientRows = patients ?? [];
  const noteRows = notes ?? [];
  const userEmails = new Map(users.map((item) => [item.id, item.email ?? 'E-mail indisponível']));
  const notesByPatient = new Map<string, typeof noteRows>();
  for (const note of noteRows) notesByPatient.set(note.patient_id, [...(notesByPatient.get(note.patient_id) ?? []), note]);
  const now = Date.now();
  const confirmedUsers = users.filter((item) => !!item.email_confirmed_at).length;
  const recentUsers = [...users].sort((a,b) => +new Date(b.created_at) - +new Date(a.created_at)).slice(0,8);
  const upcoming = (appointments ?? []).filter((a) => new Date(a.starts_at).getTime() >= now && !['cancelled'].includes(a.status)).slice(0,12);
  const completed = (appointments ?? []).filter((a) => a.status === 'attended').length;
  const cancelled = (appointments ?? []).filter((a) => a.status === 'cancelled').length;
  const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza', year:'numeric', month:'2-digit', day:'2-digit' }).format(new Date());
  const todayAppointments = (appointments ?? []).filter((a) => new Intl.DateTimeFormat('en-CA', { timeZone:'America/Fortaleza', year:'numeric', month:'2-digit', day:'2-digit' }).format(new Date(a.starts_at)) === todayKey).length;

  return <main className="admin-shell">
    <header className="admin-top"><a className="brand brand-link" href="/admin"><div className="brandmark"><span>✳</span></div><div><strong>PsicoAgenda</strong><small>Central administrativa</small></div></a><div className="admin-top-right"><span className="admin-live"><i/> Acesso administrativo</span><a className="secondary-btn" href="/dashboard">Área profissional ↗</a><form action={async () => { 'use server'; const client = await createClient(); await client.auth.signOut(); redirect('/login'); }}><button className="secondary-btn">Sair</button></form></div></header>
    <section className="admin-hero"><div><span className="admin-eyebrow">CENTRAL DE OPERAÇÕES · PSICOAGENDA</span><h1>Visão geral da<br/><em>plataforma.</em></h1><p>Acompanhe crescimento e movimentação da agenda em um só lugar.</p></div><div className="admin-hero-mark">✳</div></section>
    <section className="admin-metrics">
      <article className="admin-metric"><span>CONTAS CADASTRADAS</span><strong>{users.length}</strong><small>{confirmedUsers} com e-mail confirmado</small><b>♙</b></article>
      <article className="admin-metric"><span>CADASTROS DE PACIENTES</span><strong>{patientCount ?? 0}</strong><small>Registros na plataforma</small><b>♡</b></article>
      <article className="admin-metric"><span>ATENDIMENTOS</span><strong>{appointmentCount ?? 0}</strong><small>{todayAppointments} previstos para hoje</small><b>◷</b></article>
      <article className="admin-metric"><span>REALIZADOS</span><strong>{completed}</strong><small>{cancelled} cancelados na amostra carregada</small><b>✓</b></article>
      <article className="admin-metric"><span>REGISTROS DE PRONTUÁRIO</span><strong>{noteCount ?? 0}</strong><small>{noteRows[0]?.created_at ? 'Último registro em ' + fmtDate(noteRows[0].created_at) : 'Nenhuma observação registrada'}</small><b>✎</b></article>
    </section>
    <div className="admin-content-grid">
      <section className="admin-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">MOVIMENTAÇÃO</span><h2>Próximos atendimentos</h2><p>Somente data, horário e situação. Dados de pacientes e conteúdo clínico não são exibidos.</p></div><span className="admin-panel-icon">◷</span></div>
        {!upcoming.length ? <div className="admin-empty">Nenhum atendimento futuro encontrado.</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Data e horário</th><th>Duração</th><th>Modalidade</th><th>Situação</th></tr></thead><tbody>{upcoming.map((a) => <tr key={a.id}><td>{fmtDate(a.starts_at)}</td><td>{a.duration_minutes} min</td><td>{a.modality === 'online' ? 'Online' : 'Presencial'}</td><td><span className={'admin-status status-'+a.status}>{statusLabel[a.status] ?? a.status}</span></td></tr>)}</tbody></table></div>}
      </section>
      <section className="admin-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">CRESCIMENTO</span><h2>Novas contas</h2><p>Cadastros mais recentes no sistema.</p></div><span className="admin-panel-icon">♙</span></div>
        <div className="admin-users">{recentUsers.map((item) => <div className="admin-user" key={item.id}><span className="admin-user-avatar">{(item.email ?? '?').slice(0,1).toUpperCase()}</span><div><strong>{item.email ?? 'E-mail indisponível'}</strong><small>Cadastro em {fmtDay(item.created_at)}</small></div><span className={item.email_confirmed_at ? 'admin-confirmed' : 'admin-pending'}>{item.email_confirmed_at ? 'Confirmado' : 'Pendente'}</span></div>)}</div>
      </section>
    </div>
    <section className="admin-panel admin-records-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">ACESSO ADMINISTRATIVO RESTRITO</span><h2>Prontuários dos pacientes</h2><p>Visualização nominal e conteúdo das observações clínicas registradas. Acesso exclusivo à conta administrativa.</p></div><span className="admin-panel-icon">✎</span></div>
      {!patientRows.length ? <div className="admin-empty">Nenhum paciente cadastrado.</div> : <div className="admin-patient-records">{patientRows.map((patient) => {
        const patientNotes = notesByPatient.get(patient.id) ?? [];
        return <article className="admin-patient-record" key={patient.id}><div className="admin-patient-record-heading"><div><h3>{patient.display_name || 'Paciente sem nome'}</h3><p>Profissional responsável: {userEmails.get(patient.owner_id) ?? 'Conta não localizada'}{patient.email ? ' · ' + patient.email : ''}</p></div><span>{patientNotes.length} {patientNotes.length === 1 ? 'registro' : 'registros'}</span></div>
          {!patientNotes.length ? <p className="admin-empty">Nenhuma observação registrada para este paciente.</p> : <div className="admin-note-list">{patientNotes.map((note) => <div className="admin-note-item" key={note.id}><time>{fmtDate(note.created_at)}</time><p>{note.note}</p></div>)}</div>}
        </article>;
      })}</div>}
    </section>
    <footer className="admin-footer"><span>PSICOAGENDA <b>✳</b></span><span>PAINEL RESTRITO · DADOS OPERACIONAIS</span></footer>
  </main>;
}
