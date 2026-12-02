# Controle de OS · TECSAÚDE

Sistema interno da Engenharia Clínica do Hospital Unimed Vitória para acompanhar as OS do Neovero: andamento, lançamento obrigatório às sextas, corretivas após calibração e motivo das pendentes.

- **Site:** GitHub Pages (este repositório)
- **Dados e login:** Supabase (plano gratuito)
- **Acesso:** um login único da equipe. Em cada aparelho, a pessoa escolhe o próprio nome em "Quem está usando?" (fica salvo no aparelho), e os registros saem com o nome dela.

## Configuração (uma vez só)

1. **Supabase:** crie um projeto em supabase.com (região *South America – São Paulo*).
2. **Banco:** abra *SQL Editor → New query*, cole o conteúdo de `schema.sql` e clique em *Run*.
3. **Chaves:** em *Project Settings → API*, copie a **Project URL** e a chave **anon public** para o `config.js`.
   Nunca use a chave `service_role` no site.
4. **Bloquear cadastro:** em *Authentication → Sign In / Providers*, desligue **"Allow new users to sign up"**.
5. **Endereço do site:** em *Authentication → URL Configuration*, coloque o endereço do GitHub Pages em **Site URL** e em **Redirect URLs** (necessário para o "Esqueci a senha").
6. **Login da equipe:** em *Authentication → Users → Add user → Create new user*, crie o e-mail e a senha da equipe e marque **Auto Confirm User**.
7. **Primeira carga:** entre no site, escolha seu nome e, na aba *Importar relatório*, envie o Excel do Neovero (RelOsSintetico).

## Uso

- **Todo mês:** importar o relatório novo. Os registros da equipe são mantidos.
- **Toda sexta:** lançar no Neovero as OS em "Feitas, falta lançar" e marcar como lançadas.
- **Trocar a senha da equipe:** *Authentication → Users* → no usuário, *Send password recovery* (ou "Esqueci a senha" no site). Depois disso, cada aparelho precisa entrar de novo.
- O plano gratuito do Supabase pausa projetos sem acesso por 7 dias. Com uso semanal isso não acontece; se pausar, reative no painel.

## Dados

Nenhum dado do hospital fica neste repositório. Tudo fica no Supabase, protegido pelo login e pelas regras do `schema.sql`.
