import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function Login({ searchParams }: { searchParams: { error?: string; message?: string } }) {
  async function signIn(formData: FormData) {
    'use server';
    const supabase = await createClient();
    const email = String(formData.get('email') || '').trim();
    const password = String(formData.get('password') || '');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) redirect(`/login?error=${encodeURIComponent('Confira seu e-mail e senha.')}`);
    redirect('/dashboard');
  }
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20 }}>
      <div className="card" style={{ width: 'min(420px,100%)', padding: 30 }}>
        <div className="brand" style={{ padding: '0 0 20px' }}>
          <div className="brandmark">♡</div>
          <div><strong>PsicoAgenda</strong><small>Seu consultório, com leveza.</small></div>
        </div>
        <h1 className="heading">Bem-vinda</h1>
        <p className="sub">Entre para organizar seus atendimentos.</p>
        {searchParams.error && <p role="alert" style={{ color: '#a45f5c', fontSize: 13 }}>{searchParams.error}</p>}
        {searchParams.message && <p role="status" style={{ color: '#53715e', fontSize: 13 }}>{searchParams.message}</p>}
        <form action={signIn}>
          <div className="field"><label htmlFor="email">E-mail</label><input id="email" name="email" type="email" required autoComplete="username" /></div>
          <div className="field"><label htmlFor="password">Senha</label><input id="password" name="password" type="password" required autoComplete="current-password" /></div>
          <button className="btn" style={{ width: '100%', marginTop: 12 }}>Entrar</button>
        </form>
        <p className="muted" style={{ fontSize: 11, marginTop: 18 }}>
          Primeiro acesso: crie o usuário da psicóloga em Supabase → Authentication → Users. O cadastro público fica desabilitado.
        </p>
      </div>
    </main>
  );
}
