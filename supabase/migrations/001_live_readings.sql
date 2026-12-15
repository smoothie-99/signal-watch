-- Live readings only. Synthetic replay must never call these tables.
begin;
create table public.daily_readings (
 id uuid primary key default gen_random_uuid(),
 signal_id text not null check (signal_id = 'daegu-temperature'),
 record_date date not null,
 normalized_value numeric not null,
 unit text not null check (unit = '°C'),
 source_name text not null check (source_name = 'Open-Meteo'),
 source_url text not null,
 source_time timestamptz not null,
 fetched_at timestamptz not null,
 record_timezone text not null check (record_timezone = 'Asia/Seoul'),
 raw_response jsonb not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 sealed_at timestamptz,
 unique (signal_id, record_date),
 check (record_date = (fetched_at at time zone 'Asia/Seoul')::date)
);
create table public.reading_status (
 signal_id text primary key check (signal_id = 'daegu-temperature'),
 last_good_reading_id uuid references public.daily_readings(id),
 freshness text not null,
 error_code text not null,
 last_attempt_at timestamptz not null,
 last_success_at timestamptz,
 check ((freshness = 'fresh' and error_code = 'none') or
        (freshness = 'stale' and error_code in ('timeout','auth','rate_limit','offline','schema_error')))
);
alter table public.daily_readings enable row level security;
alter table public.reading_status enable row level security;
revoke all on public.daily_readings, public.reading_status from anon, authenticated, public;
grant select, insert, update on public.daily_readings, public.reading_status to service_role;

-- Serialize updates for this signal; never overwrite a sealed daily record.
create function public.save_live_reading(p_reading jsonb, p_raw jsonb)
returns public.daily_readings
language plpgsql security invoker set search_path = ''
as $$
declare saved public.daily_readings; attempted timestamptz;
begin
 attempted := (p_reading->>'fetched_at')::timestamptz;
 perform pg_catalog.pg_advisory_xact_lock(404001);
 insert into public.daily_readings(signal_id,record_date,normalized_value,unit,source_name,source_url,source_time,fetched_at,record_timezone,raw_response)
 values (p_reading->>'signal_id',(p_reading->>'record_date')::date,(p_reading->>'normalized_value')::numeric,p_reading->>'unit',p_reading->>'source_name',p_reading->>'source_url',(p_reading->>'source_time')::timestamptz,attempted,p_reading->>'record_timezone',p_raw)
 on conflict (signal_id,record_date) do update set normalized_value=excluded.normalized_value,unit=excluded.unit,source_name=excluded.source_name,source_url=excluded.source_url,source_time=excluded.source_time,fetched_at=excluded.fetched_at,raw_response=excluded.raw_response,updated_at=now()
 where daily_readings.sealed_at is null and excluded.fetched_at >= daily_readings.fetched_at
 returning * into saved;
 if saved.id is null then
   select * into strict saved from public.daily_readings where signal_id=p_reading->>'signal_id' and record_date=(p_reading->>'record_date')::date;
 end if;
 insert into public.reading_status values(saved.signal_id,saved.id,'fresh','none',attempted,attempted)
 on conflict(signal_id) do update set last_good_reading_id=excluded.last_good_reading_id,freshness='fresh',error_code='none',last_attempt_at=excluded.last_attempt_at,last_success_at=excluded.last_success_at
 where reading_status.last_attempt_at <= excluded.last_attempt_at;
 return saved;
end;
$$;

create function public.save_live_failure(p_error text, p_attempted timestamptz)
returns void language plpgsql security invoker set search_path = ''
as $$
begin
 perform pg_catalog.pg_advisory_xact_lock(404001);
 insert into public.reading_status(signal_id,freshness,error_code,last_attempt_at)
 values('daegu-temperature','stale',p_error,p_attempted)
 on conflict(signal_id) do update set freshness='stale',error_code=excluded.error_code,last_attempt_at=excluded.last_attempt_at
 where reading_status.last_attempt_at <= excluded.last_attempt_at;
end;
$$;
revoke all on function public.save_live_reading(jsonb,jsonb), public.save_live_failure(text,timestamptz) from public, anon, authenticated;
grant execute on function public.save_live_reading(jsonb,jsonb), public.save_live_failure(text,timestamptz) to service_role;
commit;
