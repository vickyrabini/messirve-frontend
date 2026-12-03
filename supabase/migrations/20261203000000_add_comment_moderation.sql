-- Moderación de comentarios (requisito de Apple, Guideline 1.2: contenido generado por usuarios).
-- Todas las FKs a auth.users tienen `on delete cascade` para que deleteUserAccount siga funcionando.

-- Denuncias de comentarios. Los usuarios solo pueden crear las suyas; el admin las lee y
-- resuelve vía service_role (/admin/reports).
create table public.comment_reports (
  id uuid primary key default gen_random_uuid(),
  comment_id uuid not null references public.service_comments(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('spam', 'offensive', 'other')),
  created_at timestamptz not null default now(),
  unique (comment_id, reporter_id)
);

create index comment_reports_comment_id_idx on public.comment_reports(comment_id);

alter table public.comment_reports enable row level security;

create policy "Users insert own reports" on public.comment_reports
  for insert to authenticated
  with check (reporter_id = auth.uid());

-- Bloqueos entre usuarios: quien bloquea deja de ver los comentarios del bloqueado.
create table public.user_blocks (
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

alter table public.user_blocks enable row level security;

create policy "Users read own blocks" on public.user_blocks
  for select to authenticated
  using (blocker_id = auth.uid());

create policy "Users insert own blocks" on public.user_blocks
  for insert to authenticated
  with check (blocker_id = auth.uid());

create policy "Users delete own blocks" on public.user_blocks
  for delete to authenticated
  using (blocker_id = auth.uid());
