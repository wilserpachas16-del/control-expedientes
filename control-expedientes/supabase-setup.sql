-- Ejecuta esto en Supabase → SQL Editor → New query → Run

create table ordenes (
  id text primary key,
  uploaded_at timestamptz default now(),
  estado_manual text,
  data jsonb not null
);

-- Habilita el acceso para tu equipo (simplificado: cualquiera con la anon key
-- puede leer/escribir, ya que es una app interna sin login de usuarios).
alter table ordenes enable row level security;

create policy "acceso publico lectura" on ordenes
  for select using (true);

create policy "acceso publico escritura" on ordenes
  for insert with check (true);

create policy "acceso publico actualizacion" on ordenes
  for update using (true);

create policy "acceso publico borrado" on ordenes
  for delete using (true);
