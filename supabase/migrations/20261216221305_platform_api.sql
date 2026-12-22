
alter table app_private.registration_requests add column waitlisted_at timestamptz;
grant select (group_id, status) on app_private.registration_requests to anita_form_writer;
create policy ingest_group_aggregate on app_private.registration_requests for select to anita_form_writer
using (status = 'bestaetigt' and exists (select 1 from app_private.course_groups g where g.id = group_id));

create function app_private.public_catalog(p_slug text) returns jsonb
language sql stable security definer set search_path = '' as $$
  with profile as (select * from app_private.teacher_profile where id = 1)
  select jsonb_build_object(
    'profile', (select to_jsonb(p) - 'id' - 'updated_at' from profile p),
    'courses', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', c.id, 'slug', c.slug, 'title', c.title, 'level', c.level, 'type', c.type,
        'shortDescription', c.short_description, 'description', c.description,
        'duration', c.duration_label, 'lessonsPerWeek', c.lessons_per_week,
        'lessonMinutes', c.lesson_minutes, 'flexNote', c.flex_note,
        'maxParticipants', case when (select show_availability from profile) then c.default_group_capacity end,
        'price', case when (select show_prices from profile) then c.price_label end,
        'groups', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', g.id, 'name', g.name, 'startDate', g.starts_on, 'endDate', g.ends_on,
            'capacity', case when (select show_availability from profile) then g.capacity end,
            'confirmed', case when (select show_availability from profile) then
              (select count(r.group_id) from app_private.registration_requests r
                where r.group_id = g.id and r.status = 'bestaetigt') end,
            'sessions', coalesce((
              select jsonb_agg(jsonb_build_object('id', s.id, 'weekday', s.weekday,
                'start', left(s.starts_at::text,5), 'end', left(s.ends_at::text,5))
                order by s.weekday, s.starts_at)
              from app_private.group_sessions s where s.group_id = g.id
            ), '[]'::jsonb)
          ) order by g.starts_on, g.id) from app_private.course_groups g where g.course_id = c.id
        ), '[]'::jsonb)
      ) order by c.title, c.id)
      from app_private.courses c where c.status = 'veroeffentlicht' and (p_slug is null or c.slug = p_slug)
    ), '[]'::jsonb)
  );
$$;
alter function app_private.public_catalog(text) owner to anita_catalog;

create function api.public_catalog(p_slug text default null) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select app_private.public_catalog(p_slug);
$$;

create function app_private.consume_form_limit(p_ip_key text, p_email_key text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  window_start timestamptz := date_bin(interval '15 minutes', now(), timestamptz '2000-01-01 00:00:00+00');
  ip_hits integer;
  email_hits integer;
begin
  -- Distinct namespaces enable different limits without keeping raw identifiers.
  insert into app_private.form_limits as bucket (bucket_key, window_at, hits) values (p_ip_key, window_start, 1)
  on conflict (bucket_key, window_at) do update set hits = least(bucket.hits + 1, 21) returning hits into ip_hits;
  if ip_hits > 20 then return false; end if;
  insert into app_private.form_limits as bucket (bucket_key, window_at, hits) values (p_email_key, window_start, 1)
  on conflict (bucket_key, window_at) do update set hits = least(bucket.hits + 1, 6) returning hits into email_hits;
  delete from app_private.form_limits where (window_at, bucket_key) in
    (select window_at, bucket_key from app_private.form_limits where window_at < window_start - interval '1 hour'
     order by window_at, bucket_key limit 100 for update skip locked);
  return email_hits <= 5;
end $$;
alter function app_private.consume_form_limit(text,text) owner to anita_form_writer;

create function app_private.submit_contact(p jsonb) returns void
language sql volatile security definer set search_path = '' as $$
  insert into app_private.contact_messages (name,email,subject,message,submission_key)
  values (btrim(p->>'name'), btrim(p->>'email'),
    coalesce(nullif(btrim(p->>'subject'),''),'Allgemeine Anfrage'), btrim(p->>'message'), (p->>'submissionKey')::uuid)
  on conflict do nothing;
$$;
alter function app_private.submit_contact(jsonb) owner to anita_form_writer;

create function app_private.submit_registration(p jsonb) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare accepted integer;
begin
  if p->>'privacyAccepted' is distinct from 'true' then
    raise exception 'Privacy acknowledgment required' using errcode = '23514';
  end if;
  with eligible as (
    select c.id as course_id, c.title, c.level, c.type,
      g.id as group_id, g.name, g.starts_on, g.ends_on, g.capacity
    from app_private.courses c
    left join app_private.course_groups g on g.course_id = c.id and g.id = (p->>'groupId')::uuid
    where c.slug = p->>'courseSlug'
      and ((c.type = 'einzel' and p->>'groupId' is null) or (c.type = 'gruppe' and g.id is not null))
  ), inserted as (
    insert into app_private.registration_requests
      (course_id, group_id, first_name, last_name, email, phone, message, offer_snapshot,
       privacy_notice_version, privacy_acknowledged_at, submission_key, waitlisted_at)
    select e.course_id, e.group_id, btrim(p->>'firstName'), btrim(p->>'lastName'),
      btrim(p->>'email'), btrim(p->>'phone'), nullif(btrim(p->>'message'),''),
      jsonb_build_object('title', e.title, 'level', e.level, 'type', e.type, 'group',
        case when e.group_id is not null then jsonb_build_object(
          'name',e.name,'startsOn',e.starts_on,'endsOn',e.ends_on,'sessions',(
            select jsonb_agg(jsonb_build_object('weekday',s.weekday,'start',s.starts_at,'end',s.ends_at)
              order by s.weekday,s.starts_at)
            from app_private.group_sessions s where s.group_id = e.group_id
          )) end), p->>'privacyNoticeVersion', now(), (p->>'submissionKey')::uuid,
      case when e.capacity <= (select count(r.group_id) from app_private.registration_requests r
          where r.group_id = e.group_id and r.status = 'bestaetigt') then now() end
    from eligible e on conflict do nothing
  )
  select count(*) into accepted from eligible;
  if accepted = 0 then raise exception 'Offer is unavailable' using errcode = 'PT409'; end if;
end $$;
alter function app_private.submit_registration(jsonb) owner to anita_form_writer;

create function api.is_admin() returns boolean
language sql stable security invoker set search_path = '' as $$ select app_private.is_admin() $$;

create function app_private.require_admin() returns void language plpgsql stable set search_path = '' as $$
begin
  if not app_private.is_admin() then raise exception 'Administrator required' using errcode = '42501'; end if;
end $$;

create function api.save_course(p_id uuid,p jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare c app_private.courses%rowtype;
begin
  perform app_private.require_admin();
  if p_id is null then
    insert into app_private.courses
      (slug,title,level,type,status,short_description,description,duration_label,lessons_per_week,
      lesson_minutes,default_group_capacity,price_label,flex_note)
    values (p->>'slug',p->>'title',p->>'level',p->>'type',p->>'status',p->>'shortDescription',p->>'description',
      p->>'duration',(p->>'lessonsPerWeek')::smallint,(p->>'lessonMinutes')::smallint,
      (p->>'defaultGroupCapacity')::integer,p->>'price',p->>'flexNote') returning * into c;
  else
    update app_private.courses set slug=p->>'slug', title=p->>'title', level=p->>'level', type=p->>'type',
      status=p->>'status',short_description=p->>'shortDescription',description=p->>'description',
      duration_label=p->>'duration',lessons_per_week=(p->>'lessonsPerWeek')::smallint,
      lesson_minutes=(p->>'lessonMinutes')::smallint,default_group_capacity=(p->>'defaultGroupCapacity')::integer,
      price_label=p->>'price',flex_note=p->>'flexNote'
    where id=p_id and updated_at=(p->>'expectedUpdatedAt')::timestamptz returning * into c;
    if not found then raise exception 'Course changed or is absent' using errcode = 'PT409'; end if;
  end if;
  return to_jsonb(c);
end $$;

create function api.save_group(p_course uuid,p_id uuid,p jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare g app_private.course_groups%rowtype; c app_private.courses%rowtype;
begin
  perform app_private.require_admin();
  select * into c from app_private.courses where id = p_course for update;
  if not found then raise exception 'Course not found' using errcode = 'PT404'; end if;
  if p_id is null then
    insert into app_private.course_groups (course_id,name,status,starts_on,ends_on,capacity)
    values (p_course,p->>'name',p->>'status',(p->>'startsOn')::date,(p->>'endsOn')::date,
      coalesce((p->>'capacity')::integer,c.default_group_capacity)) returning * into g;
  else
    update app_private.course_groups set name=p->>'name',status=p->>'status',
      starts_on=(p->>'startsOn')::date,ends_on=(p->>'endsOn')::date,capacity=(p->>'capacity')::integer
    where id=p_id and course_id=p_course and updated_at=(p->>'expectedUpdatedAt')::timestamptz returning * into g;
    if not found then raise exception 'Group changed or is absent' using errcode = 'PT409'; end if;
  end if;
  if jsonb_typeof(p->'sessions') is distinct from 'array' then
    raise exception 'Weekly sessions must be an array' using errcode = '22023';
  end if;
  delete from app_private.group_sessions where group_id=g.id;
  insert into app_private.group_sessions (group_id,weekday,starts_at,ends_at)
  select g.id, (s->>'weekday')::smallint,(s->>'start')::time,(s->>'end')::time
    from jsonb_array_elements(p->'sessions') s;
  return to_jsonb(g) || jsonb_build_object('sessions', coalesce((
    select jsonb_agg(to_jsonb(s) order by s.weekday,s.starts_at) from app_private.group_sessions s where s.group_id=g.id
  ), '[]'::jsonb));
end $$;

create function api.remove_offer(p_course uuid,p_group uuid default null) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare archived boolean;
begin
  perform app_private.require_admin();
  perform 1 from app_private.courses where id=p_course for update;
  if not found then raise exception 'Course not found' using errcode='PT404'; end if;
  if p_group is null then
    -- Archive even when there are no requests. This preserves published URLs and history.
    update app_private.courses set status='archiviert' where id=p_course;
    archived := true;
  else
    update app_private.course_groups set status='archiviert' where id=p_group and course_id=p_course;
    if not found then raise exception 'Group not found' using errcode='PT404'; end if;
    if not exists (select 1 from app_private.course_groups where course_id=p_course and status='offen') then
      update app_private.courses set status='entwurf' where id=p_course and status='veroeffentlicht';
    end if;
    archived := true;
  end if;
  return jsonb_build_object('archived',archived);
end $$;

create function api.manage_request(p_id uuid,p jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare r app_private.registration_requests%rowtype;
begin
  perform app_private.require_admin();
  select * into r from app_private.registration_requests where id=p_id;
  if not found then raise exception 'Request not found' using errcode='PT404'; end if;
  perform 1 from app_private.courses where id=r.course_id for update;
  if r.group_id is not null then perform 1 from app_private.course_groups where id=r.group_id for update; end if;
  if p->>'anonymize' = 'true' then
    update app_private.registration_requests set
      status='abgesagt',first_name=null,last_name=null,email=null,phone=null,message=null,internal_note=null,
      privacy_notice_version=null,privacy_acknowledged_at=null,submission_key=null,anonymized_at=clock_timestamp()
    where id=p_id and anonymized_at is null and updated_at=(p->>'expectedUpdatedAt')::timestamptz returning * into r;
  else
    update app_private.registration_requests set status=coalesce(p->>'status',status),
      internal_note=case when p ? 'internalNote' then p->>'internalNote' else internal_note end
    where id=p_id and anonymized_at is null and updated_at=(p->>'expectedUpdatedAt')::timestamptz returning * into r;
  end if;
  if not found then raise exception 'Request changed or is anonymized' using errcode='PT409'; end if;
  return to_jsonb(r) - 'submission_key';
end $$;

create function api.delete_contact(p_id uuid) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  perform app_private.require_admin();
  delete from app_private.contact_messages where id=p_id;
  if not found then raise exception 'Message not found' using errcode='PT404'; end if;
end $$;

create function api.save_teacher(p jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare profile app_private.teacher_profile%rowtype;
begin
  perform app_private.require_admin();
  update app_private.teacher_profile set teacher_name=coalesce(p->>'teacherName',teacher_name),
    brand_name=coalesce(p->>'brandName',brand_name),public_email=coalesce(p->>'publicEmail',public_email),
    intro=coalesce(p->>'intro',intro),
    show_prices=coalesce((p->>'showPrices')::boolean,show_prices),
    show_availability=coalesce((p->>'showAvailability')::boolean,show_availability),
    photo_path=case when p ? 'photoPath' then p->>'photoPath' else photo_path end
  where id=1 and updated_at=(p->>'expectedUpdatedAt')::timestamptz returning * into profile;
  if not found then raise exception 'Profile changed' using errcode='PT409'; end if;
  return to_jsonb(profile);
end $$;

create function api.admin_list(p_resource text,p_limit integer default 25,p_offset integer default 0,
  p_search text default '',p_status text default null,p_course uuid default null,p_group uuid default null,
  p_id uuid default null,p_waitlist boolean default false) returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
declare result jsonb;
declare page_size integer := greatest(1,least(100,coalesce(p_limit,25)));
declare page_offset integer := greatest(0,least(100000,coalesce(p_offset,0)));
begin
  perform app_private.require_admin();
  case p_resource
    when 'courses' then
      with filtered as (
        select * from app_private.courses c where (p_id is null or c.id=p_id)
          and (p_status is null or c.status=p_status) and strpos(lower(c.title),lower(p_search))>0
      ), page as (
        select * from filtered order by created_at desc,id limit page_size offset page_offset
      )
      select jsonb_build_object('items',coalesce((select jsonb_agg(to_jsonb(page) order by created_at desc,id) from page),'[]'),
        'total',(select count(*) from filtered)) into result;
    when 'groups' then
      with filtered as (
        select g.*, c.title as course_title from app_private.course_groups g join app_private.courses c on c.id=g.course_id
        where (p_id is null or g.id=p_id) and (p_course is null or g.course_id=p_course)
          and (p_status is null or g.status=p_status) and strpos(lower(g.name || ' ' || c.title),lower(p_search))>0
      ), page as (
        select * from filtered order by starts_on,id limit page_size offset page_offset
      )
      select jsonb_build_object('items',coalesce((select jsonb_agg(to_jsonb(g) || jsonb_build_object(
        'confirmed',(select count(*) from app_private.registration_requests r where r.group_id=g.id and r.status='bestaetigt'),
        'sessions',coalesce((select jsonb_agg(to_jsonb(s) order by s.weekday,s.starts_at)
          from app_private.group_sessions s where s.group_id=g.id),'[]')) order by g.starts_on,g.id) from page g),'[]'),
        'total',(select count(*) from filtered)) into result;
    when 'requests' then
      with filtered as (
        select r.* from app_private.registration_requests r where (p_id is null or r.id=p_id)
          and (p_status is null or r.status=p_status) and (p_course is null or r.course_id=p_course)
          and (p_group is null or r.group_id=p_group)
          and (not p_waitlist or (r.waitlisted_at is not null and r.status in ('neu','in_bearbeitung','kontaktiert')))
          and strpos(lower(concat_ws(' ',r.first_name,r.last_name,r.email,r.phone,r.offer_snapshot#>>'{group,name}')),lower(p_search))>0
      ), page as (
        select * from filtered
        order by case when p_waitlist then waitlisted_at end asc, created_at desc,id
        limit page_size offset page_offset
      )
      select jsonb_build_object('items',coalesce((select jsonb_agg(to_jsonb(page) - 'submission_key'
        order by case when p_waitlist then waitlisted_at end asc,created_at desc,id) from page),'[]'),
        'total',(select count(*) from filtered)) into result;
    when 'contacts' then
      with filtered as (
        select r.* from app_private.contact_messages r where (p_id is null or r.id=p_id)
          and strpos(lower(concat_ws(' ',r.name,r.email,r.subject)),lower(p_search))>0
      ), page as (
        select * from filtered order by created_at desc,id limit page_size offset page_offset
      )
      select jsonb_build_object('items',coalesce((select jsonb_agg(to_jsonb(page) - 'submission_key' order by created_at desc,id)
        from page),'[]'), 'total',(select count(*) from filtered)) into result;
    else raise exception 'Unknown resource' using errcode='22023';
  end case;
  return result;
end $$;

create function api.admin_schedule(p_week date,p_course uuid default null,p_scope text default 'all') returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
declare monday date := date_trunc('week',p_week::timestamp)::date;
declare today date := app_private.local_day();
begin
  perform app_private.require_admin();
  return (
    with dates as (select monday + n as day from generate_series(0,6) n),
    lessons as (
      select d.day, c.id as course_id,c.title,g.id as group_id,g.name,s.id,s.starts_at,s.ends_at
      from dates d join app_private.course_groups g on d.day >= g.starts_on
        and (g.ends_on is null or d.day <= g.ends_on)
      join app_private.courses c on c.id=g.course_id
      join app_private.group_sessions s on s.group_id=g.id and s.weekday=extract(isodow from d.day)
      where c.status <> 'archiviert' and g.status <> 'archiviert' and (p_course is null or c.id=p_course)
        and (p_scope='all' or (p_scope='upcoming' and g.starts_on >= today)
          or (p_scope='ongoing' and g.starts_on <= today and (g.ends_on is null or g.ends_on >= today))
          or (p_scope='finished' and g.ends_on < today))
    )
    select jsonb_build_object('week',monday,'items',coalesce(jsonb_agg(to_jsonb(l) || jsonb_build_object(
      'overlap',exists (select 1 from lessons o where o.day=l.day and o.id<>l.id
        and (o.starts_at=l.starts_at or (o.starts_at<l.starts_at and o.ends_at>l.starts_at)
          or (l.starts_at<o.starts_at and l.ends_at>o.starts_at))))
      order by l.day,l.starts_at,l.id),'[]'))
    from lessons l
  );
end $$;

create function api.admin_overview() returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
begin
  perform app_private.require_admin();
  return jsonb_build_object(
    'publishedCourses',(select count(*) from app_private.courses where status='veroeffentlicht'),
    'draftCourses',(select count(*) from app_private.courses where status='entwurf'),
    'upcomingGroups',(select count(*) from app_private.course_groups g join app_private.courses c on c.id=g.course_id
      where g.status='offen' and c.status<>'archiviert' and g.starts_on >= app_private.local_day()),
    'newRequests',(select count(*) from app_private.registration_requests where status='neu'),
    'confirmed',(select count(*) from app_private.registration_requests where status='bestaetigt'),
    'totalRequests',(select count(*) from app_private.registration_requests),
    'contacts',(select count(*) from app_private.contact_messages),
    'recentRequests',(select api.admin_list('requests',5,0)->'items'),
    'nextStarts',coalesce((select jsonb_agg(to_jsonb(r) order by r.starts_on,r.id) from (
      select g.id,g.course_id,g.name,g.starts_on,c.title from app_private.course_groups g
      join app_private.courses c on c.id=g.course_id where g.status='offen' and c.status<>'archiviert'
        and g.starts_on >= app_private.local_day() order by g.starts_on,g.id limit 5
    ) r),'[]'),
    'byCourse',coalesce((select jsonb_agg(to_jsonb(r) order by r.title,r.id) from (
      select c.id,c.title,count(q.id) as requested,count(q.id) filter(where q.status='bestaetigt') as confirmed
      from app_private.courses c left join app_private.registration_requests q on q.course_id=c.id
      group by c.id,c.title
    ) r),'[]'));
end $$;

create function api.admin_teacher() returns jsonb language plpgsql stable security invoker set search_path = '' as $$
begin
  perform app_private.require_admin();
  return (select to_jsonb(t) from app_private.teacher_profile t where id=1);
end $$;

revoke all on all functions in schema app_private, api from public, anon, authenticated;
grant execute on function app_private.public_catalog(text),api.public_catalog(text) to anon, authenticated;
grant execute on function app_private.is_admin(),app_private.require_admin(),app_private.local_day(),
  app_private.assert_course(uuid),app_private.assert_group(uuid) to authenticated;
grant execute on function api.is_admin(),api.save_course(uuid,jsonb),api.save_group(uuid,uuid,jsonb),
  api.remove_offer(uuid,uuid),api.manage_request(uuid,jsonb),api.delete_contact(uuid),api.save_teacher(jsonb),
  api.admin_list(text,integer,integer,text,text,uuid,uuid,uuid,boolean),
  api.admin_schedule(date,uuid,text),api.admin_overview(),api.admin_teacher() to authenticated;
grant execute on function app_private.consume_form_limit(text,text),
  app_private.submit_registration(jsonb),app_private.submit_contact(jsonb) to anita_forms;
revoke create on schema app_private from anita_catalog, anita_form_writer;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('teacher-media','teacher-media',true,1500000,array['image/jpeg','image/png','image/webp']);
create policy teacher_media_read on storage.objects for select to authenticated
using (bucket_id='teacher-media' and name ~ '^portraits/[0-9a-f-]{36}[.](jpg|png|webp)$' and (select app_private.is_admin()));
create policy teacher_media_insert on storage.objects for insert to authenticated
with check (bucket_id='teacher-media' and name ~ '^portraits/[0-9a-f-]{36}[.](jpg|png|webp)$' and (select app_private.is_admin()));
create policy teacher_media_update on storage.objects for update to authenticated
using (bucket_id='teacher-media' and name ~ '^portraits/[0-9a-f-]{36}[.](jpg|png|webp)$' and (select app_private.is_admin()))
with check (bucket_id='teacher-media' and name ~ '^portraits/[0-9a-f-]{36}[.](jpg|png|webp)$' and (select app_private.is_admin()));
create policy teacher_media_delete on storage.objects for delete to authenticated
using (bucket_id='teacher-media' and name ~ '^portraits/[0-9a-f-]{36}[.](jpg|png|webp)$' and (select app_private.is_admin()));
