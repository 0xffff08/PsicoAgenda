# PsicoAgenda

Aplicação web responsiva para organização administrativa de atendimentos psicológicos.

## Stack

Next.js, React, TypeScript, Supabase Auth/Postgres e Vercel.

## Configuração

As credenciais e identificadores de autenticação são mantidos nas variáveis de ambiente do provedor, nunca no código-fonte.

Para desenvolvimento local, copie `.env.example` para `.env.local` e configure os valores necessários em ambiente seguro. Não publique arquivos de ambiente.

## Segurança e privacidade

- Não armazene senhas, e-mails internos, nomes de usuários ou outros identificadores pessoais no repositório.
- Mantenha chaves secretas fora do navegador e fora do Git.
- As tabelas expostas devem manter RLS e políticas de acesso por usuário.
- Cadastre apenas o mínimo de dados administrativos. Não use o sistema para prontuários, diagnósticos ou notas de sessão.
- Use dados fictícios durante testes e faça revisão de segurança/LGPD antes de inserir dados reais.
- O acesso à aplicação é restrito a uma conta autorizada, configurada fora do repositório.

## WhatsApp

O envio automático não está ativado nesta versão. A alternativa inicial é o envio manual por link.

## Deploy

Projeto conectado à Vercel e ao Supabase. Não habilite upgrades, add-ons ou recursos pagos sem autorização.
