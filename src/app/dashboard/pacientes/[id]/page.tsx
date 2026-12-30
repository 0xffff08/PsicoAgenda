import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { addPatientNote } from '../../actions';

export const dynamic = 'force-dynamic';

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Fortaleza' }).format(new Date(value));
}

export default async function PatientRecord({ params, searchParams }: { params: { id: string }, searchParams: { salvo?: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: patient, error } = await supabase.from('patients')
    .select('id, display_name, code, phone, email, active, created_at')
    .eq('id', params.id).eq('owner_id', user.id).maybeSingle();
  if (error || !patient) notFound();

  const { data: notes, error: notesError } = await supabase.from('patient_notes')
    .select('id, note, created_at').eq('patient_id', patient.id)
    .eq('owner_id', user.id).order('created_at', { ascending: false });
  if (notesError) throw new Error('Não foi possível carregar o prontuário.');

  return <main className="dashboard-shell patient-record-shell">
    <header className="dashboard-top">
      <a className="brand brand-link" href="/dashboard"><div className="brandmark"><span>✳</span></div><div><strong>PsicoAgenda</strong><small>Prontuário individual</small></div></a>
      <div className="top-actions"><a className="secondary-btn" href="/dashboard#pacientes">← Voltar aos pacientes</a></div>
    </header>
    <section className="dashboard-intro patient-record-hero">
      <div className="hero-copy"><span className="eyebrow">PRONTUÁRIO INDIVIDUAL · {patient.code}</span><h1 className="heading">{patient.display_name}</h1><p className="sub">Registro privado de observações e evolução do acompanhamento.</p></div>
    </section>
    <div className="patient-record-grid">
      <section className="card workspace-card patient-note-editor">
        <div className="form-card-heading"><div className="form-icon patient-icon">✎</div><div><span className="eyebrow">NOVO REGISTRO</span><h2 className="section-title">Adicionar observação</h2><p>Registre informações relevantes do acompanhamento.</p></div></div>
        {searchParams.salvo && <p className="note-saved" role="status">Observação salva no prontuário.</p>}
        <form action={addPatientNote}>
          <input type="hidden" name="patient_id" value={patient.id}/>
          <label className="form-label">Observação clínica<textarea name="note" required minLength={1} maxLength={20000} rows={9} placeholder="Escreva sua observação..." /></label>
          <button className="btn" type="submit">Salvar no prontuário <span>→</span></button>
        </form>
        <p className="privacy-note">Apenas o profissional responsável pelo cadastro pode consultar e adicionar registros deste paciente.</p>
      </section>
      <section className="card list-card patient-note-history">
        <div className="list-heading"><div><span className="eyebrow">HISTÓRICO</span><h2 className="section-title">Registros anteriores</h2><p className="list-description">{notes?.length ?? 0} observações registradas</p></div><div className="list-heading-mark">♡</div></div>
        {!notes?.length ? <div className="empty-state"><span className="empty-illustration">✧</span><strong>Nenhuma observação registrada</strong><p>As próximas anotações aparecerão aqui.</p></div> : <div className="patient-note-list">{notes.map((item) => <article className="patient-note-item" key={item.id}><time>{formatDate(item.created_at)}</time><p>{item.note}</p></article>)}</div>}
      </section>
    </div>
    <footer className="dashboard-footer"><span>PsicoAgenda <b>✳</b></span><p>Prontuário individual e confidencial.</p></footer>
  </main>;
}
