# Pizzaria Marchellu's — Sistema Web (PWA + Supabase)

Aplicação web responsiva (PWA) em React + Vite com identidade visual **preto e dourado** para a **Pizzaria Marchellu's**, integrada ao **Supabase** (PostgreSQL + RLS + Supabase Auth) com cache local para funcionamento offline.

## Funcionalidades
- **Página inicial e história**: Hero com foto profissional, paleta preto & dourado e seção institucional.
- **Cardápio digital e personalização**: Categorias, busca em tempo real, tamanho (4 a 12 fatias), até 2 sabores (meio a meio), borda recheada, adicionais e observações.
- **Carrinho persistente e Checkout WhatsApp**: Modalidades **Delivery** e **Retirada** com envio formatado para o WhatsApp **(11) 93326-1545**.
- **Painel administrativo**: Gestão de pedidos (`Novo` → `Concluído`/`Cancelado`), CRUD completo do cardápio e configurações da loja.
- **PWA**: Manifesto web, ícones `192x192` e `512x512` (incluindo `maskable`), Service Worker com cache offline (`public/sw.js`) e prompt de instalação.

## Integração com Supabase
1. Crie um projeto no [Supabase](https://supabase.com/).
2. No **SQL Editor** do Supabase, execute em ordem:
   - `pizzaria-web/supabase/migrations/001_initial_schema.sql`
   - `pizzaria-web/supabase/seed.sql`
3. Crie um usuário administrador em **Authentication → Users** e promova-o executando no SQL Editor:
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'seu-email-admin@exemplo.com';
   ```
4. Copie `pizzaria-web/.env.example` para `pizzaria-web/.env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.

> Enquanto `.env` não for preenchido, o app funciona normalmente em modo local (`localStorage` + PIN `1234`).

## Como executar
```bash
cd pizzaria-web
npm install
npm run dev
```
