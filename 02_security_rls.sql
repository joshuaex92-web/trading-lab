-- =====================================================================
-- RUN IN: Supabase dashboard > SQL Editor > New query  (run this SECOND)
-- This is NOT a function. It turns on Row Level Security so every user can
-- only see and change their OWN rows. Do not skip it.
-- =====================================================================

-- profiles is keyed by "id" (the user's id)
alter table public.profiles enable row level security;
create policy "profiles_own" on public.profiles
  for all to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- every other table has a "user_id" column
do $$
declare t text;
begin
  foreach t in array array[
    'user_settings','trading_accounts','account_transactions','positions','orders','trades',
    'strategies','strategy_trades','journal_entries','watchlists','watchlist_symbols',
    'daily_statistics','ai_analysis'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',
      t || '_own', t);
  end loop;
end $$;
