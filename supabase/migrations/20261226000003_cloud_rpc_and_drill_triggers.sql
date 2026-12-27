-- ACU — Cloud RPC for pairing code redemption + Atomic Drill Gem/Streak Triggers
-- SECURITY DEFINER helpers stay in the private schema (revoked from API roles),
-- except public.redeem_link_code which checks auth.uid() and parent role explicitly.

create schema if not exists private;

-- 1. Secure RPC to redeem a 6-digit pairing code and link parent <-> child
create or replace function public.redeem_link_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_parent_id uuid := (select auth.uid());
  v_parent_role text;
  v_row public.link_codes%rowtype;
  v_child_name text;
  v_school_year smallint;
begin
  if v_parent_id is null then
    raise exception 'unauthorized';
  end if;

  select role into v_parent_role
  from public.profiles
  where id = v_parent_id;

  if v_parent_role is distinct from 'parent' then
    raise exception 'forbidden';
  end if;

  select * into v_row
  from public.link_codes
  where code = trim(p_code)
  for update;

  if not found then
    raise exception 'invalid';
  end if;

  if v_row.used_at is not null then
    raise exception 'used';
  end if;

  if v_row.expires_at <= now() then
    raise exception 'expired';
  end if;

  update public.link_codes
  set used_at = now()
  where id = v_row.id;

  insert into public.parent_child_links (parent_id, child_id)
  values (v_parent_id, v_row.child_id)
  on conflict (parent_id, child_id) do nothing;

  select display_name into v_child_name
  from public.profiles
  where id = v_row.child_id;

  select school_year into v_school_year
  from public.child_settings
  where child_id = v_row.child_id;

  return jsonb_build_object(
    'child_id', v_row.child_id,
    'display_name', coalesce(v_child_name, 'Student'),
    'school_year', coalesce(v_school_year, 5)
  );
end;
$$;

revoke execute on function public.redeem_link_code(text) from PUBLIC, anon;
grant execute on function public.redeem_link_code(text) to authenticated;

-- 2. Atomic gem & score update when a child answers a drill attempt correctly
create or replace function private.handle_drill_attempt_gems()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_gems integer := 0;
  v_score_inc integer := 0;
begin
  if old.child_answer is null and new.child_answer is not null and new.is_correct = true then
    if new.slot_type = 'retry' then
      v_gems := 3;
      v_score_inc := 0;
    else
      v_score_inc := 1;
      v_gems := case new.tier
        when 'LOTS' then 5
        when 'MOTS' then 10
        when 'HOTS' then 15
        else 10
      end;
    end if;

    update public.child_settings
       set gems_balance = gems_balance + v_gems,
           updated_at = now()
     where child_id = new.child_id;

    update public.daily_drills
       set gems_earned = gems_earned + v_gems,
           score = score + v_score_inc
     where id = new.drill_id;
  end if;

  return new;
end;
$$;

revoke execute on function private.handle_drill_attempt_gems()
  from PUBLIC, anon, authenticated, service_role;

drop trigger if exists on_drill_attempt_answered on public.drill_attempts;
create trigger on_drill_attempt_answered
  after update of child_answer on public.drill_attempts
  for each row
  execute function private.handle_drill_attempt_gems();

-- 3. Daily completion bonus (+20 gems) and streak update when a drill finishes
-- Uses BEFORE UPDATE so modifying new.gems_earned avoids recursive updates.
create or replace function private.handle_daily_drill_complete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_settings public.child_settings%rowtype;
  v_next_streak integer;
  v_next_longest integer;
begin
  if old.status <> 'completed' and new.status = 'completed' then
    new.gems_earned := old.gems_earned + 20;
    new.completed_at := coalesce(new.completed_at, now());

    select * into v_settings
    from public.child_settings
    where child_id = new.child_id
    for update;

    if found then
      if v_settings.last_drill_date = new.drill_date then
        v_next_streak := v_settings.current_streak;
      elsif v_settings.last_drill_date = (new.drill_date - interval '1 day')::date then
        v_next_streak := v_settings.current_streak + 1;
      else
        v_next_streak := 1;
      end if;

      v_next_longest := greatest(v_settings.longest_streak, v_next_streak);

      update public.child_settings
         set gems_balance = gems_balance + 20,
             current_streak = v_next_streak,
             longest_streak = v_next_longest,
             last_drill_date = new.drill_date,
             updated_at = now()
       where child_id = new.child_id;
    end if;
  end if;

  return new;
end;
$$;

revoke execute on function private.handle_daily_drill_complete()
  from PUBLIC, anon, authenticated, service_role;

drop trigger if exists on_daily_drill_completed on public.daily_drills;
create trigger on_daily_drill_completed
  before update of status on public.daily_drills
  for each row
  execute function private.handle_daily_drill_complete();
