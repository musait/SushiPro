-- =========================================================================
-- HOWMUCH - SUPABASE DATABASE SCHEMA
-- Run this SQL in your Supabase project SQL Editor
-- =========================================================================

-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- 0. Categories Table
create table if not exists public.categories (
  id text primary key,
  name text not null,
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 0.5. Sub Categories Table
create table if not exists public.sub_categories (
  id text primary key default uuid_generate_v4()::text,
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  parent_category text not null default 'Plats',
  sort_order integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 1. Ingredients Table
create table if not exists public.ingredients (
  id text primary key default uuid_generate_v4()::text,
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  category_id text references public.categories(id),
  unit text not null,
  purchase_price numeric not null default 0,
  purchase_quantity numeric not null default 1,
  supplier text,
  notes text,
  is_sub_recipe boolean default false,
  recipe_id text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Recipes Table
create table if not exists public.recipes (
  id text primary key default uuid_generate_v4()::text,
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  category text not null,
  sub_category_id text references public.sub_categories(id),
  portions numeric not null default 1,
  labor_cost numeric not null default 0,
  waste_percentage numeric not null default 0,
  margin_percentage numeric not null default 0,
  instructions text,
  is_sub_recipe boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Recipe Items Table (junction between recipes and ingredients)
create table if not exists public.recipe_items (
  id text primary key default uuid_generate_v4()::text,
  recipe_id text references public.recipes(id) on delete cascade,
  ingredient_id text references public.ingredients(id) on delete cascade,
  quantity numeric not null default 0,
  unit text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

alter table public.ingredients enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_items enable row level security;

-- Sub categories policies
create policy "Users can view their own sub_categories"
  on public.sub_categories for select
  using (auth.uid() = user_id or user_id is null);

create policy "Users can insert their own sub_categories"
  on public.sub_categories for insert
  with check (auth.uid() = user_id or user_id is null);

create policy "Users can update their own sub_categories"
  on public.sub_categories for update
  using (auth.uid() = user_id or user_id is null);

create policy "Users can delete their own sub_categories"
  on public.sub_categories for delete
  using (auth.uid() = user_id or user_id is null);

-- Ingredients policies
create policy "Users can view their own ingredients"
  on public.ingredients for select
  using (auth.uid() = user_id or user_id is null);

create policy "Users can insert their own ingredients"
  on public.ingredients for insert
  with check (auth.uid() = user_id or user_id is null);

create policy "Users can update their own ingredients"
  on public.ingredients for update
  using (auth.uid() = user_id or user_id is null);

create policy "Users can delete their own ingredients"
  on public.ingredients for delete
  using (auth.uid() = user_id or user_id is null);

-- Recipes policies
create policy "Users can view their own recipes"
  on public.recipes for select
  using (auth.uid() = user_id or user_id is null);

create policy "Users can insert their own recipes"
  on public.recipes for insert
  with check (auth.uid() = user_id or user_id is null);

create policy "Users can update their own recipes"
  on public.recipes for update
  using (auth.uid() = user_id or user_id is null);

create policy "Users can delete their own recipes"
  on public.recipes for delete
  using (auth.uid() = user_id or user_id is null);

-- Recipe items policies (linked through recipe ownership)
create policy "Users can view their own recipe items"
  on public.recipe_items for select
  using (
    exists (
      select 1 from public.recipes r
      where r.id = recipe_items.recipe_id
      and (r.user_id = auth.uid() or r.user_id is null)
    )
  );

create policy "Users can insert their own recipe items"
  on public.recipe_items for insert
  with check (
    exists (
      select 1 from public.recipes r
      where r.id = recipe_items.recipe_id
      and (r.user_id = auth.uid() or r.user_id is null)
    )
  );

create policy "Users can update their own recipe items"
  on public.recipe_items for update
  using (
    exists (
      select 1 from public.recipes r
      where r.id = recipe_items.recipe_id
      and (r.user_id = auth.uid() or r.user_id is null)
    )
  );

create policy "Users can delete their own recipe items"
  on public.recipe_items for delete
  using (
    exists (
      select 1 from public.recipes r
      where r.id = recipe_items.recipe_id
      and (r.user_id = auth.uid() or r.user_id is null)
    )
  );
