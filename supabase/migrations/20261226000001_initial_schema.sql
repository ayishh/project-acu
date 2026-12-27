-- Project Naddine — Initial Schema (Phase 1 + Phase 2 placeholders)
-- Follows Supabase Postgres & RLS best practices:
--   * Explicit indexes on every foreign key & RLS lookup column
--   * RLS enabled on every table in public schema
--   * TO authenticated used everywhere (never auth.role())
--   * (select auth.uid()) wrapped for query-plan caching
--   * USING + WITH CHECK on all UPDATE policies
--   * SECURITY INVOKER only (no SECURITY DEFINER functions in public)

-- ---------------------------------------------------------------------------
-- 1. Core tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('parent', 'child')),
  display_name text not null,
  preferred_lang text not null default 'en' check (preferred_lang in ('en', 'bm')),
  created_at timestamptz not null default now()
);

create table public.link_codes (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.profiles (id) on delete cascade,
  code char(6) not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.parent_child_links (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles (id) on delete cascade,
  child_id uuid not null references public.profiles (id) on delete cascade,
  linked_at timestamptz not null default now(),
  unique (parent_id, child_id)
);

create table public.child_settings (
  child_id uuid primary key references public.profiles (id) on delete cascade,
  school_year smallint not null default 5 check (school_year in (1, 5)),
  active_nodes text[] not null default array['Y5-1.1'],
  completed_nodes text[] not null default '{}',
  daily_target smallint not null default 10 check (daily_target between 5 and 20),
  gems_balance integer not null default 0 check (gems_balance >= 0),
  current_streak integer not null default 0 check (current_streak >= 0),
  longest_streak integer not null default 0 check (longest_streak >= 0),
  last_drill_date date,
  updated_at timestamptz not null default now()
);

create table public.daily_drills (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.profiles (id) on delete cascade,
  drill_date date not null,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  score smallint not null default 0,
  total_qs smallint not null default 10,
  stars_earned smallint not null default 0 check (stars_earned between 0 and 3),
  gems_earned integer not null default 0,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (child_id, drill_date)
);

create table public.drill_attempts (
  id uuid primary key default gen_random_uuid(),
  drill_id uuid not null references public.daily_drills (id) on delete cascade,
  child_id uuid not null references public.profiles (id) on delete cascade,
  slot_type text not null check (slot_type in ('active', 'mistake', 'spiral', 'retry')),
  node_code text not null,
  tier text not null check (tier in ('LOTS', 'MOTS', 'HOTS')),
  question_payload jsonb not null,
  child_answer text,
  is_correct boolean,
  time_spent_sec integer not null default 0,
  scratchpad_used boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.mistake_queue (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.profiles (id) on delete cascade,
  node_code text not null,
  consecutive_correct smallint not null default 0,
  next_review_date date not null,
  cleared boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (child_id, node_code)
);

create table public.rewards (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  description text not null default '',
  gem_cost integer not null check (gem_cost > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.reward_redemptions (
  id uuid primary key default gen_random_uuid(),
  reward_id uuid not null references public.rewards (id) on delete cascade,
  child_id uuid not null references public.profiles (id) on delete cascade,
  parent_id uuid not null references public.profiles (id) on delete cascade,
  gem_cost_snapshot integer not null check (gem_cost_snapshot > 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- ---------------------------------------------------------------------------
-- 2. Phase 2 placeholder tables
-- ---------------------------------------------------------------------------

create table public.weekly_leaderboards (
  id uuid primary key default gen_random_uuid(),
  week_start date not null,
  child_id uuid not null references public.profiles (id) on delete cascade,
  gems_this_week integer not null default 0,
  drills_completed integer not null default 0,
  unique (week_start, child_id)
);

create table public.quiz_battles (
  id uuid primary key default gen_random_uuid(),
  player_a_id uuid not null references public.profiles (id) on delete cascade,
  player_b_id uuid references public.profiles (id) on delete set null,
  node_code text not null,
  status text not null default 'waiting' check (status in ('waiting', 'active', 'completed', 'cancelled')),
  winner_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 3. Indexes (every FK and hot RLS/query column)
-- ---------------------------------------------------------------------------

create index link_codes_child_id_idx on public.link_codes (child_id);
create index parent_child_links_parent_id_idx on public.parent_child_links (parent_id);
create index parent_child_links_child_id_idx on public.parent_child_links (child_id);
create index daily_drills_child_date_idx on public.daily_drills (child_id, drill_date);
create index drill_attempts_drill_id_idx on public.drill_attempts (drill_id);
create index drill_attempts_child_node_idx on public.drill_attempts (child_id, node_code);
create index mistake_queue_due_idx on public.mistake_queue (child_id, cleared, next_review_date);
create index rewards_parent_id_idx on public.rewards (parent_id);
create index reward_redemptions_reward_id_idx on public.reward_redemptions (reward_id);
create index reward_redemptions_parent_status_idx on public.reward_redemptions (parent_id, status);
create index reward_redemptions_child_created_idx on public.reward_redemptions (child_id, created_at);
create index weekly_leaderboards_child_id_idx on public.weekly_leaderboards (child_id);
create index quiz_battles_player_a_idx on public.quiz_battles (player_a_id);
create index quiz_battles_player_b_idx on public.quiz_battles (player_b_id);
create index quiz_battles_winner_idx on public.quiz_battles (winner_id);

-- ---------------------------------------------------------------------------
-- 4. Enable Row Level Security on every table
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.link_codes enable row level security;
alter table public.parent_child_links enable row level security;
alter table public.child_settings enable row level security;
alter table public.daily_drills enable row level security;
alter table public.drill_attempts enable row level security;
alter table public.mistake_queue enable row level security;
alter table public.rewards enable row level security;
alter table public.reward_redemptions enable row level security;
alter table public.weekly_leaderboards enable row level security;
alter table public.quiz_battles enable row level security;

-- ---------------------------------------------------------------------------
-- 5. RLS Policies
-- ---------------------------------------------------------------------------

-- profiles: users manage their own row; parents can read linked children
create policy "profiles_select_self_or_linked_child"
  on public.profiles for select
  to authenticated
  using (
    id = (select auth.uid())
    or exists (
      select 1 from public.parent_child_links l
      where l.parent_id = (select auth.uid())
        and l.child_id = profiles.id
    )
  );

create policy "profiles_insert_self"
  on public.profiles for insert
  to authenticated
  with check (id = (select auth.uid()));

create policy "profiles_update_self"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- link_codes: child creates and reads their own pairing codes
create policy "link_codes_select_own"
  on public.link_codes for select
  to authenticated
  using (child_id = (select auth.uid()));

create policy "link_codes_insert_own"
  on public.link_codes for insert
  to authenticated
  with check (child_id = (select auth.uid()));

-- parent_child_links: visible to the linked parent or child
create policy "parent_child_links_select_participant"
  on public.parent_child_links for select
  to authenticated
  using (
    parent_id = (select auth.uid())
    or child_id = (select auth.uid())
  );

-- child_settings: child can SELECT own; only linked parent can UPDATE
create policy "child_settings_select_own_or_parent"
  on public.child_settings for select
  to authenticated
  using (
    child_id = (select auth.uid())
    or exists (
      select 1 from public.parent_child_links l
      where l.parent_id = (select auth.uid())
        and l.child_id = child_settings.child_id
    )
  );

create policy "child_settings_insert_own"
  on public.child_settings for insert
  to authenticated
  with check (child_id = (select auth.uid()));

create policy "child_settings_update_by_linked_parent"
  on public.child_settings for update
  to authenticated
  using (
    exists (
      select 1 from public.parent_child_links l
      where l.parent_id = (select auth.uid())
        and l.child_id = child_settings.child_id
    )
  )
  with check (
    exists (
      select 1 from public.parent_child_links l
      where l.parent_id = (select auth.uid())
        and l.child_id = child_settings.child_id
    )
  );

-- daily_drills: child manages own; linked parent can read
create policy "daily_drills_select_own_or_parent"
  on public.daily_drills for select
  to authenticated
  using (
    child_id = (select auth.uid())
    or exists (
      select 1 from public.parent_child_links l
      where l.parent_id = (select auth.uid())
        and l.child_id = daily_drills.child_id
    )
  );

create policy "daily_drills_insert_own"
  on public.daily_drills for insert
  to authenticated
  with check (child_id = (select auth.uid()));

create policy "daily_drills_update_own"
  on public.daily_drills for update
  to authenticated
  using (child_id = (select auth.uid()))
  with check (child_id = (select auth.uid()));

-- drill_attempts: child manages own; linked parent can read
create policy "drill_attempts_select_own_or_parent"
  on public.drill_attempts for select
  to authenticated
  using (
    child_id = (select auth.uid())
    or exists (
      select 1 from public.parent_child_links l
      where l.parent_id = (select auth.uid())
        and l.child_id = drill_attempts.child_id
    )
  );

create policy "drill_attempts_insert_own"
  on public.drill_attempts for insert
  to authenticated
  with check (child_id = (select auth.uid()));

create policy "drill_attempts_update_own"
  on public.drill_attempts for update
  to authenticated
  using (child_id = (select auth.uid()))
  with check (child_id = (select auth.uid()));

-- mistake_queue: child manages own; linked parent can read
create policy "mistake_queue_select_own_or_parent"
  on public.mistake_queue for select
  to authenticated
  using (
    child_id = (select auth.uid())
    or exists (
      select 1 from public.parent_child_links l
      where l.parent_id = (select auth.uid())
        and l.child_id = mistake_queue.child_id
    )
  );

create policy "mistake_queue_insert_own"
  on public.mistake_queue for insert
  to authenticated
  with check (child_id = (select auth.uid()));

create policy "mistake_queue_update_own"
  on public.mistake_queue for update
  to authenticated
  using (child_id = (select auth.uid()))
  with check (child_id = (select auth.uid()));

-- rewards: parent has full CRUD on own; linked children can read active rewards
create policy "rewards_select_owner_or_linked_child"
  on public.rewards for select
  to authenticated
  using (
    parent_id = (select auth.uid())
    or (
      is_active = true
      and exists (
        select 1 from public.parent_child_links l
        where l.parent_id = rewards.parent_id
          and l.child_id = (select auth.uid())
      )
    )
  );

create policy "rewards_insert_parent"
  on public.rewards for insert
  to authenticated
  with check (parent_id = (select auth.uid()));

create policy "rewards_update_parent"
  on public.rewards for update
  to authenticated
  using (parent_id = (select auth.uid()))
  with check (parent_id = (select auth.uid()));

create policy "rewards_delete_parent"
  on public.rewards for delete
  to authenticated
  using (parent_id = (select auth.uid()));

-- reward_redemptions: child inserts pending & reads own; parent reads & approves/rejects
create policy "reward_redemptions_select_participant"
  on public.reward_redemptions for select
  to authenticated
  using (
    child_id = (select auth.uid())
    or parent_id = (select auth.uid())
  );

create policy "reward_redemptions_insert_child_pending"
  on public.reward_redemptions for insert
  to authenticated
  with check (
    child_id = (select auth.uid())
    and status = 'pending'
    and exists (
      select 1 from public.parent_child_links l
      where l.parent_id = reward_redemptions.parent_id
        and l.child_id = (select auth.uid())
    )
  );

create policy "reward_redemptions_update_parent"
  on public.reward_redemptions for update
  to authenticated
  using (parent_id = (select auth.uid()))
  with check (parent_id = (select auth.uid()));

-- Phase 2 placeholders: strict self/participant read until Phase 2 launches
create policy "weekly_leaderboards_select_self"
  on public.weekly_leaderboards for select
  to authenticated
  using (child_id = (select auth.uid()));

create policy "quiz_battles_select_participant"
  on public.quiz_battles for select
  to authenticated
  using (
    player_a_id = (select auth.uid())
    or player_b_id = (select auth.uid())
  );

-- Enable Realtime broadcasts for parent live activity & redemptions
alter publication supabase_realtime add table public.daily_drills;
alter publication supabase_realtime add table public.reward_redemptions;
