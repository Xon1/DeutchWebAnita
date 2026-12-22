

create schema app_private;
create schema api;
revoke all on schema app_private, api from public, anon, authenticated;
grant usage on schema app_private, api to anon, authenticated;

create role anita_catalog nologin;
create role anita_membership nologin;
create role anita_form_writer nologin;
create role anita_forms nologin;
grant usage on schema app_private to anita_catalog, anita_membership, anita_form_writer, anita_forms;
grant anita_catalog, anita_membership, anita_form_writer to current_user;
grant create on schema app_private to anita_catalog, anita_membership, anita_form_writer;
alter default privileges in schema app_private, api revoke execute on functions from public, anon, authenticated;

create table app_private.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(slug) <= 60 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(btrim(title)) between 1 and 160),
  level text not null default 'A1' check (level in ('A1','A2','B1','B2','C1','Grammatik','Sonstiges')),
  type text not null default 'gruppe' check (type in ('gruppe','einzel')),
  status text not null default 'entwurf' check (status in ('entwurf','veroeffentlicht','archiviert')),
  short_description text not null default '' check (length(short_description) <= 600),
  description text not null default '' check (length(description) <= 12000),
  duration_label text check (length(duration_label) <= 80),
  lessons_per_week smallint check (lessons_per_week > 0),
  lesson_minutes smallint check (lesson_minutes > 0),
  default_group_capacity integer check (default_group_capacity is null or (default_group_capacity > 0 and type = 'gruppe')),
  price_label text check (length(price_label) <= 120),
  flex_note text check (flex_note is null or (length(flex_note) <= 1000 and type = 'einzel')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'veroeffentlicht' or length(btrim(short_description)) > 0)
);

create table app_private.course_groups (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references app_private.courses on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 160),
  status text not null default 'entwurf' check (status in ('entwurf','offen','archiviert')),
  starts_on date,
  ends_on date,
  capacity integer check (capacity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, course_id),
  check (ends_on is null or (starts_on is not null and ends_on >= starts_on)),
  check (status <> 'offen' or (starts_on is not null and capacity is not null))
);
create index course_groups_course_start on app_private.course_groups(course_id, starts_on);
create index course_groups_open_start on app_private.course_groups(starts_on, course_id) where status = 'offen';

create table app_private.group_sessions (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references app_private.course_groups on delete cascade,
  weekday smallint not null check (weekday between 1 and 7),
  starts_at time not null check (starts_at < time '24:00' and extract(second from starts_at) = 0),
  ends_at time check (ends_at > starts_at and extract(second from ends_at) = 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (group_id, weekday, starts_at)
);

create table app_private.registration_requests (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references app_private.courses on delete restrict,
  group_id uuid,
  first_name text,
  last_name text,
  email text,
  phone text,
  message text check (length(message) <= 4000),
  status text not null default 'neu' check (status in ('neu','in_bearbeitung','kontaktiert','bestaetigt','abgesagt')),
  internal_note text check (length(internal_note) <= 4000),
  offer_snapshot jsonb not null check (jsonb_typeof(offer_snapshot) = 'object'),
  privacy_notice_version text,
  privacy_acknowledged_at timestamptz,
  submission_key uuid unique,
  anonymized_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status_changed_at timestamptz not null default now(),
  foreign key (group_id, course_id) references app_private.course_groups(id, course_id) on delete restrict,
  check ((
    case when anonymized_at is null then
      length(btrim(first_name)) between 1 and 100 and length(btrim(last_name)) between 1 and 100
      and length(email) <= 254 and email = btrim(email)
      and email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]{2,}$'
      and length(phone) <= 40 and length(regexp_replace(phone, '[^0-9]', '', 'g')) >= 6
      and length(privacy_notice_version) between 1 and 80 and privacy_acknowledged_at is not null
      and submission_key is not null
    else
      first_name is null and last_name is null and email is null and phone is null
      and message is null and internal_note is null and privacy_notice_version is null
      and privacy_acknowledged_at is null and submission_key is null and status = 'abgesagt'
    end) is true)
);
create index requests_recent on app_private.registration_requests(created_at desc, id);
create index requests_status_recent on app_private.registration_requests(status, created_at desc, id);
create index requests_course_recent on app_private.registration_requests(course_id, created_at desc, id);
create index requests_group_course on app_private.registration_requests(group_id, course_id);
create index requests_confirmed on app_private.registration_requests(group_id)
  where status = 'bestaetigt' and group_id is not null;

create table app_private.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 200),
  email text not null check (length(email) <= 254 and email = btrim(email)
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]{2,}$'),
  subject text not null default 'Allgemeine Anfrage' check (length(subject) between 1 and 300),
  message text not null check (length(btrim(message)) between 1 and 10000),
  submission_key uuid not null unique,
  created_at timestamptz not null default now()
);
create index contact_messages_recent on app_private.contact_messages(created_at desc, id);

create table app_private.teacher_profile (
  id smallint primary key default 1 check (id = 1),
  teacher_name text not null check (length(btrim(teacher_name)) between 1 and 160),
  brand_name text not null check (length(btrim(brand_name)) between 1 and 160),
  public_email text not null check (length(public_email) <= 254 and public_email = btrim(public_email)
    and public_email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]{2,}$'),
  intro text not null default '' check (length(intro) <= 2000),
  photo_path text check (photo_path ~ '^portraits/[0-9a-f-]{36}[.](jpg|png|webp)$'),
  show_prices boolean not null default true,
  show_availability boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into app_private.teacher_profile (teacher_name, brand_name, public_email, intro)
values ('Anita','Deutsch mit Anita','deutschmitanita@outlook.com',
  'Ich helfe dir, Deutsch zu lernen – persönlich und Schritt für Schritt.');

create table app_private.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);

-- Short-lived, opaque rate-limit buckets shared by all Nitro instances.
create table app_private.form_limits (
  bucket_key text not null check (bucket_key ~ '^[0-9a-f]{64}$'),
  window_at timestamptz not null,
  hits integer not null check (hits > 0),
  primary key (bucket_key, window_at)
);
create index form_limits_window on app_private.form_limits(window_at);

alter table app_private.courses enable row level security;
alter table app_private.course_groups enable row level security;
alter table app_private.group_sessions enable row level security;
alter table app_private.registration_requests enable row level security;
alter table app_private.contact_messages enable row level security;
alter table app_private.teacher_profile enable row level security;
alter table app_private.admin_users enable row level security;
alter table app_private.form_limits enable row level security;
revoke all on all tables in schema app_private from public, anon, authenticated;

grant select (user_id) on app_private.admin_users to anita_membership;
create policy membership_lookup on app_private.admin_users for select to anita_membership
using (user_id = (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid);

create function app_private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from app_private.admin_users);
$$;
alter function app_private.is_admin() owner to anita_membership;
revoke all on function app_private.is_admin() from public, anon, authenticated;
grant execute on function app_private.is_admin() to authenticated;
revoke create on schema app_private from anita_membership;

create policy courses_admin on app_private.courses for all to authenticated
using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy groups_admin on app_private.course_groups for all to authenticated
using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy sessions_admin on app_private.group_sessions for all to authenticated
using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy requests_admin_read on app_private.registration_requests for select to authenticated
using ((select app_private.is_admin()));
create policy requests_admin_update on app_private.registration_requests for update to authenticated
using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy contacts_admin_read on app_private.contact_messages for select to authenticated
using ((select app_private.is_admin()));
create policy contacts_admin_delete on app_private.contact_messages for delete to authenticated
using ((select app_private.is_admin()));
create policy teacher_admin_read on app_private.teacher_profile for select to authenticated
using ((select app_private.is_admin()));
create policy teacher_admin_update on app_private.teacher_profile for update to authenticated
using ((select app_private.is_admin())) with check ((select app_private.is_admin()));

grant select on app_private.courses, app_private.course_groups, app_private.group_sessions,
  app_private.registration_requests, app_private.contact_messages, app_private.teacher_profile to authenticated;
grant insert, update, delete on app_private.courses, app_private.course_groups, app_private.group_sessions to authenticated;
grant update (status, internal_note, anonymized_at, first_name, last_name, email, phone, message,
  privacy_notice_version, privacy_acknowledged_at, submission_key) on app_private.registration_requests to authenticated;
grant delete on app_private.contact_messages to authenticated;
grant update (teacher_name, brand_name, public_email, intro, photo_path, show_prices, show_availability)
  on app_private.teacher_profile to authenticated;

create function app_private.local_day() returns date
language sql stable set search_path = '' as $$ select (now() at time zone 'Europe/Vienna')::date $$;
grant execute on function app_private.local_day() to anita_catalog, anita_form_writer, authenticated;

grant select on app_private.courses, app_private.course_groups, app_private.group_sessions to anita_catalog, anita_form_writer;
grant select on app_private.teacher_profile to anita_catalog;
grant select (group_id, status) on app_private.registration_requests to anita_catalog;
grant insert on app_private.registration_requests, app_private.contact_messages to anita_form_writer;
grant select, insert, update, delete on app_private.form_limits to anita_form_writer;
create policy form_limits_worker on app_private.form_limits for all to anita_form_writer
using (true) with check (true);
create policy courses_published on app_private.courses for select to anita_catalog, anita_form_writer
using (status = 'veroeffentlicht');
create policy groups_published on app_private.course_groups for select to anita_catalog, anita_form_writer
using (status = 'offen' and starts_on >= (select app_private.local_day())
  and exists (select 1 from app_private.courses c where c.id = course_id));
create policy sessions_published on app_private.group_sessions for select to anita_catalog, anita_form_writer
using (exists (select 1 from app_private.course_groups g where g.id = group_id));
create policy confirmed_group_aggregate on app_private.registration_requests for select to anita_catalog
using (status = 'bestaetigt' and exists (select 1 from app_private.course_groups g where g.id = group_id));
create policy teacher_catalog on app_private.teacher_profile for select to anita_catalog using (id = 1);
create policy requests_ingest on app_private.registration_requests for insert to anita_form_writer
with check (status = 'neu' and internal_note is null and anonymized_at is null
  and exists (select 1 from app_private.courses c where c.id = course_id and (
    (c.type = 'einzel' and group_id is null) or (c.type = 'gruppe' and exists (
      select 1 from app_private.course_groups g where g.id = group_id and g.course_id = c.id)))));
create policy contacts_ingest on app_private.contact_messages for insert to anita_form_writer with check (true);

create function app_private.touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := clock_timestamp(); return new; end $$;
create trigger courses_touch before update on app_private.courses for each row execute function app_private.touch();
create trigger groups_touch before update on app_private.course_groups for each row execute function app_private.touch();
create trigger sessions_touch before update on app_private.group_sessions for each row execute function app_private.touch();
create trigger teacher_touch before update on app_private.teacher_profile for each row execute function app_private.touch();

create function app_private.guard_course() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.type <> old.type and (exists (select 1 from app_private.course_groups where course_id = old.id)
    or exists (select 1 from app_private.registration_requests where course_id = old.id)) then
    raise exception 'Course type has dependent records' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger guard_course before update of type on app_private.courses
for each row execute function app_private.guard_course();

create function app_private.guard_group() returns trigger language plpgsql set search_path = '' as $$
declare
  course_kind text;
  confirmed bigint;
begin
  if tg_op = 'UPDATE' and (new.id, new.course_id) is distinct from (old.id, old.course_id) then
    raise exception 'Group identity is immutable' using errcode = '23514';
  end if;
  select type into course_kind from app_private.courses where id = new.course_id for update;
  if course_kind is distinct from 'gruppe' then
    raise exception 'Only group courses can have groups' using errcode = '23514';
  end if;
  if tg_op = 'UPDATE' and new.capacity is distinct from old.capacity then
    if current_setting('transaction_isolation') <> 'read committed' then
      raise exception 'Capacity changes require read committed' using errcode = '25000';
    end if;
    -- UPDATE already holds the group row lock. This query reads after obtaining it.
    select count(*) into confirmed from app_private.registration_requests
      where group_id = old.id and status = 'bestaetigt';
    if (new.capacity is null and confirmed > 0) or new.capacity < confirmed then
      raise exception 'Capacity is below confirmed attendance' using errcode = 'PT409';
    end if;
  end if;
  return new;
end $$;
create trigger guard_group before insert or update on app_private.course_groups
for each row execute function app_private.guard_group();

create function app_private.guard_session() returns trigger language plpgsql set search_path = '' as $$
begin
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'Schedule changes require read committed' using errcode = '25000';
  end if;
  if tg_op = 'DELETE' then
    perform 1 from app_private.course_groups where id = old.group_id for update;
    return old;
  end if;
  if tg_op = 'UPDATE' and (new.id, new.group_id) is distinct from (old.id, old.group_id) then
    raise exception 'Session identity is immutable' using errcode = '23514';
  end if;
  perform 1 from app_private.course_groups where id = new.group_id for update;
  if exists (
    select 1 from app_private.group_sessions s
    where s.group_id = new.group_id and s.weekday = new.weekday and s.id <> new.id
      and (s.starts_at = new.starts_at
        or (s.starts_at < new.starts_at and s.ends_at > new.starts_at)
        or (new.starts_at < s.starts_at and new.ends_at > s.starts_at))
  ) then
    raise exception 'Overlapping weekly sessions' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger guard_session before insert or update or delete on app_private.group_sessions
for each row execute function app_private.guard_session();

create function app_private.assert_course(course uuid) returns void language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from app_private.courses c where c.id = course and c.type = 'gruppe'
      and c.status = 'veroeffentlicht' and not exists
      (select 1 from app_private.course_groups g where g.course_id = c.id and g.status = 'offen'))
  then raise exception 'A published group course must have an open group' using errcode = '23514';
  end if;
end $$;

create function app_private.assert_group(group_key uuid) returns void language plpgsql set search_path = '' as $$
declare course uuid;
begin
  select course_id into course from app_private.course_groups where id = group_key;
  if exists (select 1 from app_private.course_groups g where g.id = group_key and g.status = 'offen'
      and not exists (select 1 from app_private.group_sessions s where s.group_id = g.id))
  then raise exception 'An open group must have a weekly session' using errcode = '23514';
  end if;
  perform app_private.assert_course(course);
end $$;

create function app_private.check_catalog() returns trigger language plpgsql set search_path = '' as $$
begin
  case tg_table_name
    when 'courses' then perform app_private.assert_course(new.id);
    when 'course_groups' then
      if tg_op = 'DELETE' then perform app_private.assert_course(old.course_id);
      else perform app_private.assert_group(new.id); end if;
    when 'group_sessions' then
      perform app_private.assert_group(case when tg_op = 'DELETE' then old.group_id else new.group_id end);
  end case;
  return null;
end $$;
create constraint trigger course_publish_check after insert or update on app_private.courses
deferrable initially deferred for each row execute function app_private.check_catalog();
create constraint trigger group_publish_check after insert or update or delete on app_private.course_groups
deferrable initially deferred for each row execute function app_private.check_catalog();
create constraint trigger group_schedule_check after insert or update or delete on app_private.group_sessions
deferrable initially deferred for each row execute function app_private.check_catalog();
grant execute on function app_private.assert_course(uuid), app_private.assert_group(uuid) to authenticated;

create function app_private.guard_request() returns trigger language plpgsql set search_path = '' as $$
declare
  group_row app_private.course_groups%rowtype;
  course_status text;
  confirmed bigint;
begin
  -- The narrowly scoped ingest function supplies only initial, non-confirmed rows.
  if tg_op = 'INSERT' and new.status = 'neu' then return new; end if;
  if tg_op = 'DELETE' then
    raise exception 'Use request anonymization to retain offer history' using errcode = '23514';
  end if;
  if tg_op = 'UPDATE' then
    if old.anonymized_at is not null
       or (new.id,new.course_id,new.group_id,new.offer_snapshot,new.created_at)
           is distinct from (old.id,old.course_id,old.group_id,old.offer_snapshot,old.created_at)
       or (new.anonymized_at is null and
           (new.first_name,new.last_name,new.email,new.phone,new.message,new.privacy_notice_version,
            new.privacy_acknowledged_at,new.submission_key) is distinct from
           (old.first_name,old.last_name,old.email,old.phone,old.message,old.privacy_notice_version,
            old.privacy_acknowledged_at,old.submission_key)) then
      raise exception 'Request history is immutable' using errcode = '23514';
    end if;
    new.updated_at := clock_timestamp();
    new.status_changed_at := case when new.status <> old.status then new.updated_at else old.status_changed_at end;
  end if;
  if new.group_id is not null and (new.status = 'bestaetigt' or (tg_op = 'UPDATE' and old.status = 'bestaetigt')) then
    if current_setting('transaction_isolation') <> 'read committed' then
      raise exception 'Capacity changes require read committed' using errcode = '25000';
    end if;
    select status into course_status from app_private.courses where id = new.course_id for update;
    select * into group_row from app_private.course_groups where id = new.group_id for update;
    if new.status = 'bestaetigt' and (tg_op = 'INSERT' or old.status <> 'bestaetigt') then
      select count(*) into confirmed from app_private.registration_requests
        where group_id = new.group_id and status = 'bestaetigt' and id <> new.id;
      if course_status is distinct from 'veroeffentlicht' or group_row.status is distinct from 'offen'
        or group_row.capacity is null or confirmed >= group_row.capacity then
        raise exception 'Group cannot accept another confirmation' using errcode = 'PT409';
      end if;
    end if;
  elsif new.status = 'bestaetigt' and (tg_op = 'INSERT' or old.status <> 'bestaetigt') then
    select status into course_status from app_private.courses where id = new.course_id for update;
    if course_status is distinct from 'veroeffentlicht' then
      raise exception 'Course cannot accept confirmations' using errcode = 'PT409';
    end if;
  end if;
  return new;
end $$;
create trigger guard_request before insert or update or delete on app_private.registration_requests
for each row execute function app_private.guard_request();
