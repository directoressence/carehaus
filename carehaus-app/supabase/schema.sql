-- Care Haus — Supabase schema. Run in the Supabase SQL editor.
-- Auth (users) is handled by Supabase Auth. This adds profiles + appointments.

create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  name text, email text, phone text,
  created_at timestamptz default now()
);

create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete set null,
  name text not null, email text not null, phone text,
  service text not null, price int not null default 0,
  provider text not null default 'First available',
  date date not null, time text not null, note text,
  status text not null default 'Pending',
  created_at timestamptz default now()
);

-- Row Level Security: patients see only their own; staff role sees all.
alter table profiles enable row level security;
alter table appointments enable row level security;

create policy "own profile"      on profiles     for all using (auth.uid() = id);
create policy "own appointments" on appointments for all using (auth.uid() = user_id);
-- (Add a staff policy keyed off a custom claim/role for the staff console.)
