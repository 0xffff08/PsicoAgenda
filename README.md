# PsicoAgenda

Aplicação web responsiva para organização administrativa de atendimentos psicológicos. Interface em português e visual suave em lavanda, creme e verde. Feita com Next.js, Supabase Auth/Postgres e Vercel.

## Acesso

- Login permitido na interface: usuário `marcela.psi`.
- O usuário é convertido internamente para uma identidade de autenticação do Supabase.
- Não existe cadastro público na aplicação.
- Para concluir a conta, crie no Supabase Auth o usuário com o e-mail interno `marcela.psi@psicoagenda.invalid`, senha definida pelo responsável e e-mail confirmado.
- Desative novos cadastros em **Authentication → Settings → User Signups → Allow new users to sign up**. O login de usuários existentes deve permanecer ativo.

O código não contém senhas. Não reutilize uma senha fraca em outros serviços; troque-a por uma senha longa e exclusiva antes de usar dados reais.

## Stack

Next.js 14, React 18, TypeScript, Supabase Auth/Postgres/RLS e Vercel.

## Configuração local

1. Instale Node.js 20 ou superior.
2. Copie `.env.example` para `.env.local`.
3. Preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` com a URL e a chave publishable do Supabase.
4. Instale dependências com `npm install`.
5. Execute `npm run dev` e acesse `http://localhost:3000`.

## Deploy gratuito

O projeto Vercel está ligado ao repositório `0xffff08/PsicoAgenda` e usa as variáveis públicas do projeto Supabase existente. Não habilite upgrades, add-ons ou recursos pagos. Confira os limites dos planos Free/Hobby.

## Segurança e privacidade

- Nunca commite `.env.local`, tokens ou chaves secretas.
- A chave Supabase publishable pode estar no navegador; a service role/secret key nunca.
- As tabelas expostas devem manter RLS e políticas por usuário.
- Cadastre apenas o mínimo de dados administrativos. Não use o sistema para prontuários, diagnósticos ou notas de sessão.
- Use dados fictícios durante testes e faça revisão de segurança/LGPD antes de inserir dados reais.
- O repositório está público; considere torná-lo privado antes de adicionar configurações ou documentação operacional.

## WhatsApp

Envio automático não está ativado nesta versão gratuita. A alternativa inicial é link `wa.me` para envio manual.

## Mobile

A compilação Android/iOS com Capacitor é uma etapa separada. O site web deve estar publicado antes de configurar o app móvel.
