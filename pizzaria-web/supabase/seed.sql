-- =============================================================================
-- Pizzaria Marchellu's — Dados iniciais (Seed)
-- Execute após 001_initial_schema.sql.
-- =============================================================================

insert into public.store_settings (
  id,
  store_name,
  whatsapp_number,
  whatsapp_display,
  landline_display,
  address,
  hours,
  delivery_fee,
  free_delivery_threshold,
  half_and_half_rule,
  is_open
) values (
  1,
  'Pizzaria Marchellu''s',
  '5511933261545',
  '(11) 93326-1545',
  '(11) 2604-8865',
  'Rua do Acre, 293 - Mooca, Vila Bertioga, São Paulo - SP',
  'Segunda a Segunda · 18h00 às 23h45',
  8.90,
  120.00,
  'highest',
  true
)
on conflict (id) do nothing;

insert into public.pizza_options (option_type, slug, name, meta_label, price_delta, available, sort_order)
values
  ('size', 'pequena', 'Pequena', '4 fatias', 0.00, true, 1),
  ('size', 'media', 'Média', '6 fatias', 12.00, true, 2),
  ('size', 'grande', 'Grande', '8 fatias', 22.00, true, 3),
  ('size', 'familia', 'Família', '12 fatias', 32.00, true, 4),
  ('crust', 'tradicional', 'Borda tradicional', '', 0.00, true, 1),
  ('crust', 'catupiry', 'Borda de Catupiry', '', 10.00, true, 2),
  ('crust', 'cheddar', 'Borda de Cheddar', '', 10.00, true, 3),
  ('crust', 'cream-cheese', 'Borda de Cream Cheese', '', 12.00, true, 4),
  ('crust', 'chocolate', 'Borda de Chocolate', '', 12.00, true, 5),
  ('extra', 'mucarela-extra', 'Muçarela extra', '', 7.00, true, 1),
  ('extra', 'bacon', 'Bacon crocante', '', 8.00, true, 2),
  ('extra', 'azeitona', 'Azeitonas pretas', '', 4.00, true, 3),
  ('extra', 'cebola-caramelizada', 'Cebola caramelizada', '', 6.00, true, 4),
  ('extra', 'rucula', 'Rúcula fresca', '', 5.00, true, 5),
  ('extra', 'catupiry-cobertura', 'Catupiry extra', '', 9.00, true, 6)
on conflict (option_type, slug) do nothing;

insert into public.products (name, category, description, price, image_url, tag, available, customizable, sort_order)
select v.name, v.category, v.description, v.price, v.image_url, v.tag, v.available, v.customizable, v.sort_order
from (
  values
    ('Margherita Clássica', 'Tradicionais', 'Molho San Marzano, muçarela fior di latte, tomate confit e manjericão fresco.', 44.90, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85', 'Clássica', true, true, 1),
    ('Calabresa Artesanal', 'Tradicionais', 'Calabresa defumada fatiada, cebola roxa laminada, azeitonas pretas e muçarela.', 46.90, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85', 'Favorita', true, true, 2),
    ('Portuguesa da Casa', 'Tradicionais', 'Presunto italiano, ovos cozidos, cebola roxa, ervilha fresca e muçarela.', 49.90, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85', 'Tradição', true, true, 3),
    ('Quatro Queijos Nobres', 'Especiais', 'Muçarela, gorgonzola dolce, provolone defumado e parmesão 12 meses.', 54.90, 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=85', 'Especial', true, true, 4),
    ('Pepperoni Imperial', 'Especiais', 'Pepperoni levemente picante crocante, muçarela especial e toque de orégano.', 56.90, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=85', 'Mais pedida', true, true, 5),
    ('Frango com Catupiry', 'Especiais', 'Peito de frango desfiado temperado na casa e autêntico Catupiry cremoso.', 52.90, 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=900&q=85', 'Cremosa', true, true, 6),
    ('Marchellu''s Trufada', 'Premium', 'Creme de trufas negras, cogumelos Paris salteados, fior di latte e grana padano.', 64.90, 'https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?auto=format&fit=crop&w=900&q=85', 'Moda da Casa', true, true, 7),
    ('Parma & Rúcula', 'Premium', 'Presunto de Parma maturado, rúcula selvagem, tomate seco e lascas de parmesão.', 66.90, 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=900&q=85', 'Chef', true, true, 8),
    ('Chocolate Belga & Morango', 'Doces', 'Ganache de chocolate meio amargo belga, morangos frescos e raspas douradas.', 49.90, 'https://images.unsplash.com/photo-1548369937-47519962c11a?auto=format&fit=crop&w=900&q=85', 'Sobremesa', true, true, 9),
    ('Banana Caramelizada', 'Doces', 'Banana prata assada no forno a lenha, doce de leite cremoso e canela.', 45.90, 'https://images.unsplash.com/photo-1588315029754-2dd089d39a1a?auto=format&fit=crop&w=900&q=85', 'Doce', true, true, 10),
    ('Corniccione Alho & Parmesão', 'Entradas', 'Massa artesanal crocante assada no forno a lenha com azeite, alho confit e parmesão.', 26.90, 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=900&q=85', 'Entrada', true, false, 11),
    ('Refrigerante 2L', 'Bebidas', 'Coca-Cola, Guaraná Antarctica ou Sprite 2L bem gelado.', 14.00, 'https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=900&q=85', 'Gelado', true, false, 12),
    ('Soda Italiana Siciliana', 'Bebidas', 'Água gaseificada com xarope artesanal de limão siciliano e hortelã fresca.', 13.50, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=85', 'Artesanal', true, false, 13)
) as v(name, category, description, price, image_url, tag, available, customizable, sort_order)
where not exists (select 1 from public.products p where p.name = v.name);

-- =============================================================================
-- Promover usuário do Supabase Auth para administrador (execute após criar o usuário):
--
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
-- where email = 'seu-email-admin@exemplo.com';
-- =============================================================================
