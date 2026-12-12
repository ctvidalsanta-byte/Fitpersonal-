# FitPersonal

Plataforma de gestão para personal trainers construída com Next.js, Supabase e Vercel.

## Configuração

1. Crie as variáveis `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` a partir do projeto Supabase Fitpersonal.
2. Instale dependências com `npm install`.
3. Rode `npm run dev`.
4. Acesse `/` para cadastro/login e `/painel` após autenticar.

## Banco de dados

A migration inicial `fitpersonal_core_schema` cria perfis, alunos, exercícios, planos de treino, itens de treino, avaliações, hidratação e nutrição com RLS. Dados são isolados pelo `trainer_id` autenticado.

## Segurança

Nunca coloque chaves `service_role` ou `sb_secret_...` no navegador. Use somente a chave publishable no cliente e mantenha RLS habilitado.

## Próximas entregas

Treinos completos, avaliações e evolução visual, portal do aluno, uploads de logotipo, relatórios, notificações e recursos de IA serão adicionados em módulos incrementais.
