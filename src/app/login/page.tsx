import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

const ALLOWED_USERNAME = process.env.PSICOAGENDA_LOGIN_USERNAME;
const AUTH_EMAIL = process.env.PSICOAGENDA_LOGIN_EMAIL;

export default async function Login({ searchParams }: { searchParams: { error?: string } }) {
  async function signIn(formData: FormData) {
    'use server';
    const username = String(formData.get('username') || '').trim().toLowerCase();
    const password = String(formData.get('password') || '');

    // Reject every username except the one explicitly authorized for this app.
    if (!ALLOWED_USERNAME || !AUTH_EMAIL || (username !== ALLOWED_USERNAME && username !== AUTH_EMAIL.toLowerCase()) || !password) {
      redirect('/login?error=Usuário%20ou%20senha%20inválidos.');
    }

    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: AUTH_EMAIL,
      password,
    });

    if (error) {
      redirect('/login?error=Usuário%20ou%20senha%20inválidos.');
    }
    redirect('/dashboard');
  }

  return (
    <main className="login-shell">
      <section className="card login-card">
        <div className="brand">
          <div className="brandmark">♡</div>
          <div>
            <strong>PsicoAgenda</strong>
            <small>Seu consultório, com leveza.</small>
          </div>
        </div>
        <div className="login-intro">
          <span className="eyebrow">ESPAÇO DE TRABALHO</span>
          <h1 className="heading">Bem-vindo(a)</h1>
          <p className="sub">Entre para organizar sua rotina de atendimentos.</p>
        </div>
        {searchParams.error && <p className="form-error" role="alert">{searchParams.error}</p>}
        <form action={signIn}>
          <div className="field">
            <label htmlFor="username">Usuário</label>
            <input id="username" name="username" type="text" autoComplete="username" placeholder="Seu usuário" required />
          </div>
          <div className="field">
            <label htmlFor="password">Senha</label>
            <input id="password" name="password" type="password" autoComplete="current-password" placeholder="Sua senha" required />
          </div>
          <button className="btn" type="submit">Entrar na agenda <span aria-hidden="true">→</span></button>
        </form>
        <p className="login-footnote">Acesso individual e protegido.</p>
      </section>
    </main>
  );
}
