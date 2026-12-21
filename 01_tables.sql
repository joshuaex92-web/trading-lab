-- =====================================================================
-- RUN IN: Supabase dashboard > SQL Editor > New query  (run this FIRST)
-- This is NOT a function. It creates the 14 tables and indexes.
-- =====================================================================

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  currency char(3) not null default 'USD',
  timezone text not null default 'UTC',
  daily_profit_goal numeric(18,2),
  daily_loss_limit numeric(18,2),
  default_spread numeric(12,6) not null default 0,
  commission_per_lot numeric(12,4) not null default 0,
  slippage_points numeric(12,4) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.trading_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Demo account',
  currency char(3) not null default 'USD',
  initial_balance numeric(18,2) not null check (initial_balance > 0),
  balance numeric(18,2) not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.account_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references public.trading_accounts(id) on delete cascade,
  type text not null check (type in ('deposit','reset','realized_pnl','commission','adjustment')),
  amount numeric(18,2) not null,
  balance_after numeric(18,2) not null,
  note text,
  created_at timestamptz not null default now()
);

create table public.positions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references public.trading_accounts(id) on delete cascade,
  symbol text not null,
  side text not null check (side in ('buy','sell')),
  quantity numeric(18,6) not null check (quantity > 0),
  entry_price numeric(18,8) not null,
  stop_loss numeric(18,8),
  take_profit numeric(18,8),
  risk_percent numeric(6,3),
  status text not null default 'open' check (status in ('open','closed')),
  opened_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references public.trading_accounts(id) on delete cascade,
  position_id uuid references public.positions(id) on delete set null,
  symbol text not null,
  side text not null check (side in ('buy','sell')),
  order_type text not null check (order_type in ('market','limit','stop')),
  quantity numeric(18,6) not null check (quantity > 0),
  price numeric(18,8),
  stop_loss numeric(18,8),
  take_profit numeric(18,8),
  status text not null default 'pending' check (status in ('pending','filled','cancelled','rejected')),
  created_at timestamptz not null default now(),
  filled_at timestamptz
);

-- A "trade" is a CLOSED position. Your statistics are calculated from this table.
create table public.trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references public.trading_accounts(id) on delete cascade,
  symbol text not null,
  side text not null check (side in ('buy','sell')),
  quantity numeric(18,6) not null check (quantity > 0),
  entry_price numeric(18,8) not null,
  exit_price numeric(18,8) not null,
  stop_loss numeric(18,8),
  take_profit numeric(18,8),
  commission numeric(18,4) not null default 0,
  pnl numeric(18,2) not null,
  risk_reward numeric(10,2),
  session text,
  opened_at timestamptz not null,
  closed_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (closed_at >= opened_at)
);

create table public.strategies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  instruments text[],
  entry_rules text,
  exit_rules text,
  stop_loss_rules text,
  take_profit_rules text,
  risk_rules text,
  created_at timestamptz not null default now()
);

create table public.strategy_trades (
  strategy_id uuid not null references public.strategies(id) on delete cascade,
  trade_id uuid not null references public.trades(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (strategy_id, trade_id)
);

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trade_id uuid references public.trades(id) on delete set null,
  strategy_id uuid references public.strategies(id) on delete set null,
  symbol text not null,
  side text check (side in ('buy','sell')),
  entry_time timestamptz,
  exit_time timestamptz,
  entry_price numeric(18,8),
  exit_price numeric(18,8),
  stop_loss numeric(18,8),
  take_profit numeric(18,8),
  position_size numeric(18,6),
  risk_percent numeric(6,3),
  pnl numeric(18,2),
  session text,
  market_conditions text,
  entry_reason text,
  exit_reason text,
  emotional_state text,
  mistakes text,
  lessons text,
  notes text,
  tags text[],
  screenshot_before text,
  screenshot_after text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.watchlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table public.watchlist_symbols (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  watchlist_id uuid not null references public.watchlists(id) on delete cascade,
  symbol text not null,
  created_at timestamptz not null default now(),
  unique (watchlist_id, symbol)
);

create table public.daily_statistics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references public.trading_accounts(id) on delete cascade,
  stat_date date not null,
  pnl numeric(18,2) not null default 0,
  trades_count int not null default 0,
  wins int not null default 0,
  losses int not null default 0,
  best_trade numeric(18,2),
  worst_trade numeric(18,2),
  max_drawdown numeric(18,2),
  notes text,
  unique (user_id, account_id, stat_date)
);

create table public.ai_analysis (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('performance','weekly','monthly','risk','strategy')),
  period_start date,
  period_end date,
  content text not null,
  created_at timestamptz not null default now()
);

-- Indexes (speed up "my rows" and date queries)
create index on public.trading_accounts (user_id);
create index on public.account_transactions (account_id, created_at desc);
create index on public.positions (account_id, status);
create index on public.orders (account_id, status);
create index on public.trades (account_id, closed_at desc);
create index on public.trades (user_id, closed_at desc);
create index on public.journal_entries (user_id, created_at desc);
create index on public.strategies (user_id);
create index on public.watchlists (user_id);
create index on public.watchlist_symbols (watchlist_id);
create index on public.daily_statistics (user_id, stat_date desc);
create index on public.ai_analysis (user_id, created_at desc);
