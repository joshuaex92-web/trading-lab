-- =====================================================================
-- RUN IN: Supabase dashboard > SQL Editor > New query  (run this THIRD)
-- This file CONTAINS two database functions, but you still run it in the
-- SQL Editor like the others. You do NOT use the separate "Database >
-- Functions" screen. Running the file creates the functions and triggers.
--
--  1. handle_new_user(): when someone signs up, automatically creates their
--     profile and default settings.
--  2. set_updated_at(): keeps the "updated_at" column current on edits.
-- =====================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  insert into public.user_settings (user_id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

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

create trigger profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger user_settings_updated before update on public.user_settings
  for each row execute function public.set_updated_at();
create trigger journal_entries_updated before update on public.journal_entries
  for each row execute function public.set_updated_at();
