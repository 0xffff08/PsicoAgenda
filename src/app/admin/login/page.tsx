import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

const ADMIN_EMAIL = 'admin@psicoagenda.com.br';

export default async function AdminLogin({ searchParams }: { searchParams: { error?: string } }) {
  async function signIn(formData: FormData) {
    'use server';
    const password = String(formData.get('password') || '');
    if (!password) redirect('/admin/login?error=Informe%20a%20senha.');
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email: ADMIN_EMAIL, password });
    if (error || data.user?.email?.toLowerCase() !== ADMIN_EMAIL || !data.user.email_confirmed_at) {
      await supabase.auth.signOut();
      redirect('/admin/login?error=Credenciais%20administrativas%20inválidas.');
    }
    redirect('/admin');
  }

  return (
    <main className="portal-shell">
      <div className="portal-topbar">
        <a className="portal-brand" href="/login"><span className="portal-brand-symbol">p<span>+</span></span><span><strong>psicoagenda</strong><small>GESTÃO DE ATENDIMENTOS</small></span></a>
        <div className="portal-topnote"><span className="portal-lock">⌑</span> AMBIENTE PROFISSIONAL E PRIVADO</div>
      </div>
      <section className="portal-layout">
        <div className="portal-showcase"><div className="portal-showcase-inner">
          <div className="portal-overline"><i/> CONTROLE E SEGURANÇA</div>
          <h1>Central<br/>de <em>administração.</em></h1>
          <p>Área exclusiva para acompanhar os indicadores operacionais da plataforma.</p>
        </div></div>
        <div className="portal-login-side"><div className="login-card portal-login-card">
          <div className="login-card-heading"><span className="login-mini-icon">⌑</span><span className="eyebrow">ACESSO ADMINISTRATIVO</span><h2>Bem-vindo<br/>à administração.</h2><p>Entre com a senha da conta administrativa.</p></div>
          {searchParams.error && <p className="form-error" role="alert">{searchParams.error}</p>}
          <form action={signIn}>
            <div className="field"><label htmlFor="password">Senha administrativa</label><div className="portal-input-wrap"><span>⌑</span><input id="password" name="password" type="password" autoComplete="current-password" placeholder="Digite sua senha" required /></div></div>
            <button className="btn portal-submit" type="submit"><span>Acessar administração</span><b>→</b></button>
          </form>
          <a className="secondary-btn admin-entry-link" href="/login">← Voltar à área profissional</a>
          <div className="portal-login-security"><span>♧</span><p><b>Conexão protegida</b><small>Acesso permitido somente à conta administrativa confirmada.</small></p></div>
        </div><div className="portal-side-footer"><span>© PSICOAGENDA</span><span>ACESSO RESTRITO</span></div></div>
      </section>
      <footer className="portal-footer"><span>PSICOAGENDA <b>✳</b></span><span>ORGANIZAÇÃO COM CUIDADO.</span><span className="powered-by">DESENVOLVIDO POR VITOR SILVA</span></footer>
    </main>
  );
}
