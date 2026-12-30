import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

const ALLOWED_USERNAME = process.env.PSICOAGENDA_LOGIN_USERNAME;
const AUTH_EMAIL = process.env.PSICOAGENDA_LOGIN_EMAIL;

export default async function Login({ searchParams }: { searchParams: { error?: string } }) {
  async function signIn(formData: FormData) {
    'use server';
    const username = String(formData.get('username') || '').trim().toLowerCase();
    const password = String(formData.get('password') || '');
    if (!username || !password) redirect('/login?error=Usuário%20ou%20senha%20inválidos.');
    const supabase = await createClient();
    const email = username === 'admin' ? 'admin@psicoagenda.com.br' : (ALLOWED_USERNAME && AUTH_EMAIL && username === ALLOWED_USERNAME.toLowerCase() ? AUTH_EMAIL : username);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) redirect('/login?error=Usuário%20ou%20senha%20inválidos.');
    redirect(email.toLowerCase() === 'admin@psicoagenda.com.br' ? '/admin' : '/dashboard');
  }

  return (
    <main className="portal-shell">
      <div className="portal-topbar">
        <a className="portal-brand" href="/login" aria-label="PsicoAgenda">
          <span className="portal-brand-symbol">p<span>+</span></span>
          <span><strong>psicoagenda</strong><small>GESTÃO DE ATENDIMENTOS</small></span>
        </a>
        <div className="portal-topnote"><span className="portal-lock">⌑</span> AMBIENTE PROFISSIONAL E PRIVADO</div>
      </div>

      <section className="portal-layout">
        <div className="portal-showcase">
          <div className="portal-showcase-inner">
            <div className="portal-overline"><i/> CUIDADO, ORGANIZAÇÃO E PRESENÇA</div>
            <h1>Seu trabalho<br/>merece um espaço<br/><em>à altura.</em></h1>
            <p>Uma experiência mais tranquila para organizar a rotina do consultório, acompanhar horários e manter tudo em seu devido lugar.</p>
            <div className="portal-benefits">
              <div><span className="benefit-icon">◷</span><span><b>Agenda organizada</b><small>Visualize seus atendimentos com clareza.</small></span></div>
              <div><span className="benefit-icon">♡</span><span><b>Cadastros em um só lugar</b><small>Encontre rapidamente as informações administrativas.</small></span></div>
              <div><span className="benefit-icon">✧</span><span><b>Privacidade em primeiro lugar</b><small>Acesso individual e protegido.</small></span></div>
            </div>
          </div>
          <div className="portal-visual" aria-hidden="true">
            <div className="portal-visual-ring ring-large"/><div className="portal-visual-ring ring-small"/>
            <div className="portal-glass-card">
              <div className="glass-top"><span>SEU ESPAÇO</span><span>✧</span></div>
              <div className="glass-quote">Cuidar também<br/>é <em>organizar.</em></div>
              <div className="glass-bottom"><i/><span>UM DIA DE CADA VEZ</span></div>
            </div>
            <span className="portal-floating flower">✳</span><span className="portal-floating star">✦</span>
            <span className="portal-orbit-dot"/>
          </div>
          <div className="portal-showcase-foot"><span>PSICOAGENDA</span><span>01 — 03</span></div>
        </div>

        <div className="portal-login-side">
          <div className="login-card portal-login-card">
            <div className="login-card-heading">
              <span className="login-mini-icon">↗</span>
              <span className="eyebrow">ÁREA RESTRITA</span>
              <h2>Que bom ter você<br/>por aqui.</h2>
              <p>Entre com seus dados para acessar seu painel.</p>
            </div>
            {searchParams.error && <p className="form-error" role="alert">{searchParams.error}</p>}
            <form action={signIn}>
              <div className="field">
                <label htmlFor="username">Usuário</label>
                <div className="portal-input-wrap"><span>♙</span><input id="username" name="username" type="text" autoComplete="username" placeholder="Digite seu usuário" required /></div>
              </div>
              <div className="field">
                <label htmlFor="password">Senha</label>
                <div className="portal-input-wrap"><span>⌑</span><input id="password" name="password" type="password" autoComplete="current-password" placeholder="Digite sua senha" required /></div>
              </div>
              <button className="btn portal-submit" type="submit"><span>Acessar meu painel</span><b>→</b></button>
            </form>
            <div className="portal-login-security"><span>♧</span><p><b>Conexão protegida</b><small>Seus dados de acesso são tratados com segurança.</small></p></div>
            <p className="signup-prompt">Ainda não tem acesso? <a href="/cadastro">Criar minha conta</a></p><a className="secondary-btn admin-entry-link" href="/admin/login">Acesso administrativo →</a>
          </div>
          <div className="portal-side-footer"><span>© PSICOAGENDA</span><span>FEITO PARA UMA ROTINA MAIS LEVE</span></div>
        </div>
      </section>
      <footer className="portal-footer"><span>PSICOAGENDA <b>✳</b></span><span>ORGANIZAÇÃO COM CUIDADO.</span><span className="powered-by">DESENVOLVIDO POR VITOR SILVA</span></footer>
    </main>
  );
}
