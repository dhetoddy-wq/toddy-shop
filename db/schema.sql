create table if not exists settings (
  id int primary key check (id = 1),
  name text not null,
  name_ml text not null default '',
  tagline text not null default '',
  story text not null default '',
  phone text not null default '',
  whatsapp text not null default '',
  address text not null default '',
  landmark text not null default '',
  directions text not null default '',
  latitude double precision not null,
  longitude double precision not null,
  location_confirmed boolean not null default false,
  open_time text not null default '11:00',
  close_time text not null default '20:00',
  closed_day int not null default -1,
  announcement text not null default '',
  announcement_active boolean not null default false,
  hero_image text not null default '',
  map_url text not null default ''
);

alter table settings add column if not exists announcement text not null default '';
alter table settings add column if not exists announcement_active boolean not null default false;
alter table settings add column if not exists hero_image text not null default '';
alter table settings add column if not exists map_url text not null default '';

create table if not exists menu_items (
  id serial primary key,
  category text not null,
  name text not null,
  name_ml text not null default '',
  description text not null default '',
  price int,
  available boolean not null default true,
  image_url text not null default ''
);

alter table menu_items add column if not exists image_url text not null default '';

create table if not exists users (
  id serial primary key,
  name text not null,
  email text not null unique,
  password_hash text not null,
  role text not null default 'admin',
  created_at timestamp default current_timestamp
);

create table if not exists password_resets (
  id serial primary key,
  user_id int not null references users(id) on delete cascade,
  token_hash text not null unique,
  expires_at bigint not null,
  used boolean not null default false
);

create table if not exists gallery_items (
  id serial primary key,
  title text not null,
  caption text not null default '',
  image_url text not null
);

create table if not exists carousel_items (
  id serial primary key,
  title text not null default '',
  image_url text not null,
  sort_order int not null default 0
);

create table if not exists reviews (
  id serial primary key,
  author text not null,
  quote text not null,
  rating int not null default 5,
  image_url text not null default ''
);

alter table reviews add column if not exists image_url text not null default '';

create table if not exists allowed_admin_emails (
  id serial primary key,
  email text not null unique,
  added_at timestamp default current_timestamp
);

-- Blocks Supabase's public API from these tables.
-- The app connects directly to the database, so it still works.
alter table settings enable row level security;
alter table menu_items enable row level security;
alter table users enable row level security;
alter table password_resets enable row level security;
alter table gallery_items enable row level security;
alter table carousel_items enable row level security;
alter table reviews enable row level security;
alter table allowed_admin_emails enable row level security;
