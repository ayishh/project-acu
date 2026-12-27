-- Project Naddine — Atomic Gem Ledger Triggers for Reward Redemptions
-- Keeps gem reservation and refunds atomic inside Postgres.
-- SECURITY DEFINER helpers live in a non-exposed private schema and revoke
-- direct EXECUTE from all API roles (Supabase Security Checklist).

create schema if not exists private;

-- 1. Reserve gems atomically when a child creates a pending redemption request
create or replace function private.handle_redemption_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_updated integer;
begin
  if (select auth.uid()) is distinct from new.child_id then
    raise exception 'Unauthorized redemption insert';
  end if;

  if new.status <> 'pending' then
    raise exception 'New redemptions must start as pending';
  end if;

  update public.child_settings
     set gems_balance = gems_balance - new.gem_cost_snapshot,
         updated_at = now()
   where child_id = new.child_id
     and gems_balance >= new.gem_cost_snapshot;

  get diagnostics v_updated = row_count;
  if v_updated = 0 then
    raise exception 'Insufficient gems';
  end if;

  return new;
end;
$$;

revoke execute on function private.handle_redemption_insert()
  from PUBLIC, anon, authenticated, service_role;

drop trigger if exists on_redemption_insert on public.reward_redemptions;
create trigger on_redemption_insert
  before insert on public.reward_redemptions
  for each row
  execute function private.handle_redemption_insert();

-- 2. Prevent double-resolution and refund gems atomically on parent rejection
create or replace function private.handle_redemption_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is distinct from old.parent_id then
    raise exception 'Unauthorized redemption resolution';
  end if;

  if old.status <> 'pending' then
    raise exception 'Redemption already resolved';
  end if;

  if new.status not in ('approved', 'rejected') then
    raise exception 'Invalid redemption status transition';
  end if;

  new.resolved_at := coalesce(new.resolved_at, now());

  if new.status = 'rejected' then
    update public.child_settings
       set gems_balance = gems_balance + old.gem_cost_snapshot,
           updated_at = now()
     where child_id = old.child_id;
  end if;

  return new;
end;
$$;

revoke execute on function private.handle_redemption_update()
  from PUBLIC, anon, authenticated, service_role;

drop trigger if exists on_redemption_update on public.reward_redemptions;
create trigger on_redemption_update
  before update on public.reward_redemptions
  for each row
  execute function private.handle_redemption_update();
