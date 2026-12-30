-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor (1x saja)

-- 1. Buat tabel antrean cetak (print_queue)
create table if not exists public.print_queue (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null default 'Tamu Voyage',
  image_url text not null,
  frame_name text not null default 'Gemini Voyage',
  status text not null default 'pending' check (status in ('pending', 'printed')),
  created_at timestamptz not null default now()
);

-- 2. Aktifkan Row Level Security & izinkan akses publik untuk MVP event
alter table public.print_queue enable row level security;

drop policy if exists "Public can read print_queue" on public.print_queue;
create policy "Public can read print_queue"
  on public.print_queue for select
  using (true);

drop policy if exists "Public can insert print_queue" on public.print_queue;
create policy "Public can insert print_queue"
  on public.print_queue for insert
  with check (true);

drop policy if exists "Public can update print_queue" on public.print_queue;
create policy "Public can update print_queue"
  on public.print_queue for update
  using (true);

drop policy if exists "Public can delete print_queue" on public.print_queue;
create policy "Public can delete print_queue"
  on public.print_queue for delete
  using (true);

-- 3. Aktifkan Realtime agar foto dari HP peserta langsung muncul di laptop panitia
alter publication supabase_realtime add table public.print_queue;

-- 4. Buat Storage Bucket publik untuk menyimpan hasil Photo Strip
insert into storage.buckets (id, name, public)
values ('photobooth-strips', 'photobooth-strips', true)
on conflict (id) do nothing;

-- 5. Policy Storage: izinkan upload & baca publik pada bucket photobooth-strips
drop policy if exists "Public can view strips" on storage.objects;
create policy "Public can view strips"
  on storage.objects for select
  using (bucket_id = 'photobooth-strips');

drop policy if exists "Public can upload strips" on storage.objects;
create policy "Public can upload strips"
  on storage.objects for insert
  with check (bucket_id = 'photobooth-strips');
