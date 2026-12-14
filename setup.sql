create table if not exists public.fb_state (owner uuid primary key references auth.users(id) on delete cascade, rev bigint not null default 0, data jsonb not null default '{"trips":[],"favorites":[]}'::jsonb);
alter table public.fb_state enable row level security;
revoke all on public.fb_state from anon, authenticated;
create or replace function public.fb_read() returns jsonb language plpgsql security definer set search_path = '' as $$
declare result jsonb; uid uuid := auth.uid(); begin
if uid is null then raise exception 'Login required'; end if;
insert into public.fb_state(owner) values(uid) on conflict do nothing;
select jsonb_build_object('rev',rev,'data',data) into result from public.fb_state where owner=uid; return result; end; $$;
create or replace function public.fb_write(expected bigint,payload jsonb) returns boolean language plpgsql security definer set search_path = '' as $$
begin if auth.uid() is null then raise exception 'Login required'; end if;
if jsonb_typeof(payload->'trips') is distinct from 'array' or jsonb_typeof(payload->'favorites') is distinct from 'array' or octet_length(payload::text)>10000000 then raise exception 'Invalid data'; end if;
update public.fb_state set data=payload,rev=rev+1 where owner=auth.uid() and rev=expected; return found; end; $$;
revoke all on function public.fb_read() from public, anon;
revoke all on function public.fb_write(bigint,jsonb) from public, anon;
grant execute on function public.fb_read() to authenticated;
grant execute on function public.fb_write(bigint,jsonb) to authenticated;
