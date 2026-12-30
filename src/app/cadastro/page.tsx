import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default function Signup({ searchParams }: { searchParams: { error?: string; status?: string } }) {
  async function signUp(formData: FormData) {
    'use server';
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const password = String(formData.get('password') || '');
    const confirmPassword = String(formData.get('confirm_password') || '');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      redirect('/cadastro?error=Informe%20um%20e-mail%20válido.');
    }
    if (password.length < 8) redirect('/cadastro?error=A%20senha%20deve%20ter%20pelo%20menos%208%20caracteres.');
    if (password !== confirmPassword) redirect('/cadastro?error=As%20senhas%20não%20coincidem.');

    const supabase = await createClient();
    const origin = process.env.NEXT_PUBLIC_SITE_URL || 'https://psicoagenda-mu.vercel.app';
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${origin}/auth/callback?next=/dashboard` },
    });

    if (error) {
      const message = error.message.toLowerCase().includes('already')
        ? 'Este e-mail já possui uma conta. Entre ou recupere sua senha.'
        : 'Não foi possível criar a conta. Confira os dados e tente novamente.';
      redirect(`/cadastro?error=${encodeURIComponent(message)}`);
    }

    if (data.session) redirect('/dashboard');
    redirect('/cadastro?status=confirmar');
  }

  return (
    <main className="signup-page">
      <section className="signup-card">
        <a className="portal-brand" href="/login" aria-label="PsicoAgenda">
          <span className="portal-brand-symbol">p<span>+</span></span>
          <span><strong>psicoagenda</strong><small>GESTÃO DE ATENDIMENTOS</small></span>
        </a>
        <span className="eyebrow" style={{display:'block',marginTop:34}}>NOVO ACESSO</span>
        <h1>Crie sua conta.</h1>
        <p>Tenha seu próprio espaço para organizar pacientes e atendimentos.</p>
        {searchParams.error && <p className="form-error" role="alert">{searchParams.error}</p>}
        {searchParams.status === 'confirmar' && <div className="signup-note" role="status">Conta criada! Enviamos um link de confirmação para seu e-mail. Confirme o endereço para entrar no PsicoAgenda.</div>}
        <form action={signUp}>
          <div className="field">
            <label htmlFor="email">E-mail profissional</label>
            <input id="email" name="email" type="email" autoComplete="email" placeholder="voce@exemplo.com" required maxLength={160}/>
          </div>
          <div className="field">
            <label htmlFor="password">Senha</label>
            <input id="password" name="password" type="password" autoComplete="new-password" placeholder="Pelo menos 8 caracteres" required minLength={8}/>
          </div>
          <div className="field">
            <label htmlFor="confirm_password">Confirme sua senha</label>
            <input id="confirm_password" name="confirm_password" type="password" autoComplete="new-password" placeholder="Digite a senha novamente" required minLength={8}/>
          </div>
          <button className="btn portal-submit" type="submit"><span>Criar minha conta</span><b>→</b></button>
        </form>
        <div className="signup-note">Cada conta possui uma área independente. Seus pacientes e agendamentos não ficam visíveis para outros usuários.</div>
        <a className="signup-back" href="/login">Já possui uma conta? Entrar</a>
      </section>
      <footer className="portal-footer signup-footer"><span>PSICOAGENDA <b>✳</b></span><span className="powered-by">DESENVOLVIDO POR VITOR SILVA</span></footer>
    </main>
  );
}
