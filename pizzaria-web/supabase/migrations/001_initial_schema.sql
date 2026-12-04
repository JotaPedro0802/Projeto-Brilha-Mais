-- =============================================================================
-- Pizzaria Marchellu's — Schema inicial no Supabase (PostgreSQL)
-- Execute este script no SQL Editor do seu projeto Supabase ou via CLI.
-- =============================================================================

-- 1. Função auxiliar para atualizar `updated_at` automaticamente
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Tabela singleton de configurações da loja
create table if not exists public.store_settings (
  id smallint primary key default 1 check (id = 1),
  store_name text not null,
  whatsapp_number text not null,
  whatsapp_display text not null,
  landline_display text,
  address text not null,
  hours text not null,
  delivery_fee numeric(10, 2) not null default 8.90 check (delivery_fee >= 0),
  free_delivery_threshold numeric(10, 2) not null default 120.00 check (free_delivery_threshold >= 0),
  half_and_half_rule text not null default 'highest' check (half_and_half_rule in ('highest', 'average')),
  is_open boolean not null default true,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at
  before update on public.store_settings
  for each row execute function public.set_updated_at();

-- 3. Tabela de produtos do cardápio
create table if not exists public.products (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) > 0),
  category text not null,
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  image_url text not null default '',
  tag text not null default '',
  available boolean not null default true,
  customizable boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_available_category_sort_idx
  on public.products (available, category, sort_order, id);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- 4. Tabela unificada de opções de personalização (tamanhos, bordas e adicionais)
create table if not exists public.pizza_options (
  id bigint generated always as identity primary key,
  option_type text not null check (option_type in ('size', 'crust', 'extra')),
  slug text not null,
  name text not null check (char_length(trim(name)) > 0),
  meta_label text not null default '',
  price_delta numeric(10, 2) not null default 0 check (price_delta >= 0),
  available boolean not null default true,
  sort_order integer not null default 0,
  constraint pizza_options_type_slug_unique unique (option_type, slug)
);

create index if not exists pizza_options_type_available_sort_idx
  on public.pizza_options (option_type, available, sort_order, id);

-- 5. Tabela de cabeçalho dos pedidos
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  status text not null default 'Novo' check (
    status in ('Novo', 'Em preparo', 'Pronto / Em entrega', 'Concluído', 'Cancelado')
  ),
  order_type text not null check (
    order_type in ('Delivery', 'Retirada', 'Consumo no salão')
  ),
  customer_name text not null check (char_length(trim(customer_name)) > 0),
  customer_phone text not null check (char_length(trim(customer_phone)) >= 8),
  address text not null default '',
  neighborhood text not null default '',
  reference text not null default '',
  pickup_note text not null default '',
  table_number text not null default '',
  payment_method text not null default '',
  change_for text not null default '',
  notes text not null default '',
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  delivery_fee numeric(10, 2) not null default 0 check (delivery_fee >= 0),
  total numeric(10, 2) not null check (total >= 0),
  created_at timestamptz not null default now()
);

create index if not exists orders_status_created_at_idx
  on public.orders (status, created_at desc);

-- 6. Tabela de itens de cada pedido (snapshot histórico)
create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id bigint null references public.products(id) on delete set null,
  item_name text not null check (char_length(trim(item_name)) > 0),
  item_detail text not null default '',
  is_custom_pizza boolean not null default false,
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0)
);

create index if not exists order_items_order_id_idx
  on public.order_items (order_id);

create index if not exists order_items_product_id_idx
  on public.order_items (product_id);

-- =============================================================================
-- Segurança: Permissões Data API + Row Level Security (RLS)
-- =============================================================================

grant usage on schema public to anon, authenticated;

grant select on public.store_settings, public.products, public.pizza_options to anon, authenticated;
grant insert on public.orders, public.order_items to anon, authenticated;
grant all on public.store_settings, public.products, public.pizza_options, public.orders, public.order_items to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

alter table public.store_settings enable row level security;
alter table public.products enable row level security;
alter table public.pizza_options enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- store_settings: leitura pública; escrita apenas para admin
drop policy if exists "store_settings_public_read" on public.store_settings;
create policy "store_settings_public_read"
  on public.store_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "store_settings_admin_write" on public.store_settings;
create policy "store_settings_admin_write"
  on public.store_settings for all
  to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- products: leitura pública de itens ativos (admin vê tudo); escrita apenas admin
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
  on public.products for select
  to anon, authenticated
  using (
    available = true
    or (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );

drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write"
  on public.products for all
  to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- pizza_options: leitura pública de opções ativas (admin vê tudo); escrita apenas admin
drop policy if exists "pizza_options_public_read" on public.pizza_options;
create policy "pizza_options_public_read"
  on public.pizza_options for select
  to anon, authenticated
  using (
    available = true
    or (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );

drop policy if exists "pizza_options_admin_write" on public.pizza_options;
create policy "pizza_options_admin_write"
  on public.pizza_options for all
  to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- orders: clientes podem apenas inserir pedidos; leitura/atualização/exclusão restrita a admin (LGPD)
drop policy if exists "orders_public_insert" on public.orders;
create policy "orders_public_insert"
  on public.orders for insert
  to anon, authenticated
  with check (
    char_length(trim(customer_name)) > 0
    and char_length(trim(customer_phone)) >= 8
    and total >= 0
  );

drop policy if exists "orders_admin_manage" on public.orders;
create policy "orders_admin_manage"
  on public.orders for all
  to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- order_items: clientes podem apenas inserir itens; leitura/gestão restrita a admin
drop policy if exists "order_items_public_insert" on public.order_items;
create policy "order_items_public_insert"
  on public.order_items for insert
  to anon, authenticated
  with check (
    quantity > 0
    and unit_price >= 0
    and char_length(trim(item_name)) > 0
  );

drop policy if exists "order_items_admin_manage" on public.order_items;
create policy "order_items_admin_manage"
  on public.order_items for all
  to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');
