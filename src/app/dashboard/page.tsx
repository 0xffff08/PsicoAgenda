import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { signOut } from './actions';

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !process.env.PSICOAGENDA_LOGIN_EMAIL || user.email !== process.env.PSICOAGENDA_LOGIN_EMAIL) redirect('/login');

  const [{ count: patientsCount }, { count: appointmentsCount }] = await Promise.all([
    supabase.from('patients').select('*', { count: 'exact', head: true }).eq('owner_id', user.id),
    supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('owner_id', user.id),
  ]);

  return (
    <main className="dashboard-shell">
      <header className="dashboard-top">
        <div className="brand">
          <div className="brandmark">♡</div>
          <div><strong>PsicoAgenda</strong><small>Seu consultório, com leveza.</small></div>
        </div>
        <form action={signOut}><button className="secondary-btn">Sair</button></form>
      </header>
      <section className="card dashboard-panel">
        <span className="eyebrow">SEU ESPAÇO</span>
        <h1 className="heading">Olá! ✨</h1>
        <p className="sub">Seu espaço de organização está pronto para começar.</p>
        <div className="stat-grid">
          <div className="stat"><span className="sub">Pacientes cadastrados</span><strong>{patientsCount ?? 0}</strong></div>
          <div className="stat"><span className="sub">Atendimentos registrados</span><strong>{appointmentsCount ?? 0}</strong></div>
        </div>
        <p className="sub" style={{ marginTop: 24 }}>Esta é a primeira etapa do PsicoAgenda. A agenda e o cadastro completo serão conectados nas próximas entregas.</p>
      </section>
    </main>
  );
}
