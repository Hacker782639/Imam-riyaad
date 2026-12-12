-- IRIF Academy production schema. Run once in Supabase SQL Editor on a NEW project.
create extension if not exists pgcrypto;

create table public.academic_terms (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  starts_on date not null,
  ends_on date not null,
  is_current boolean not null default false,
  created_at timestamptz not null default now(),
  check (ends_on >= starts_on)
);
create unique index one_current_academic_term on public.academic_terms (is_current) where is_current;

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 2 and 100),
  description text not null default '',
  created_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 160),
  description text not null default '',
  class_id uuid references public.classes(id) on delete set null,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 120),
  role text not null default 'student' check (role in ('student','teacher','admin')),
  phone text not null default '',
  class_id uuid references public.classes(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  term_id uuid references public.academic_terms(id) on delete set null,
  enrolled_at timestamptz not null default now(),
  unique(student_id, course_id, term_id)
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  instructions text not null default '',
  due_at timestamptz,
  max_score int not null default 100 check (max_score between 1 and 1000),
  course_id uuid references public.courses(id) on delete set null,
  class_id uuid references public.classes(id) on delete set null,
  term_id uuid references public.academic_terms(id) on delete set null,
  is_published boolean not null default true,
  created_by uuid not null default auth.uid() references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete restrict,
  student_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  text_answer text not null default '' check (char_length(text_answer) <= 20000),
  files text[] not null default '{}' check (cardinality(files) <= 8),
  created_at timestamptz not null default now(),
  score numeric(6,2) check (score >= 0),
  corrections text not null default '',
  feedback text not null default '',
  marked_by uuid references public.profiles(id),
  marked_at timestamptz
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null default '',
  href text not null default '/student/results',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index submissions_student_created_idx on public.submissions(student_id, created_at desc);
create index submissions_assignment_idx on public.submissions(assignment_id);
create index assignments_class_due_idx on public.assignments(class_id, due_at);
create index notifications_user_created_idx on public.notifications(user_id, created_at desc);
create index enrollments_student_idx on public.enrollments(student_id);
create unique index enrollments_unique_term_idx on public.enrollments(student_id, course_id, coalesce(term_id, '00000000-0000-0000-0000-000000000000'::uuid));

create function public.current_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = auth.uid()
$$;
create function public.is_teacher() returns boolean
language sql stable security definer set search_path = '' as $$ select coalesce(public.current_role() in ('teacher','admin'), false) $$;
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$ select coalesce(public.current_role() = 'admin', false) $$;
create function public.current_class_id() returns uuid
language sql stable security definer set search_path = '' as $$ select class_id from public.profiles where id = auth.uid() $$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), 'Student'), 120));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.guard_profile_privileges() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() = old.id and not public.is_admin() then
    if new.role is distinct from old.role or new.class_id is distinct from old.class_id then
      raise exception 'Only an administrator can change roles or class placement';
    end if;
  end if;
  return new;
end $$;
create trigger guard_profile_privileges before update on public.profiles for each row execute function public.guard_profile_privileges();

create function public.check_submission() returns trigger
language plpgsql security definer set search_path = '' as $$
declare f text; top int;
begin
  if tg_op = 'INSERT' then
    new.created_at := now();
    if new.student_id <> auth.uid() then raise exception 'Cannot submit for another student'; end if;
    foreach f in array new.files loop
      if f not like new.student_id::text || '/%' then raise exception 'Invalid file path'; end if;
    end loop;
    if trim(new.text_answer) = '' and cardinality(new.files) = 0 then raise exception 'Submission is empty'; end if;
    if not exists (select 1 from public.assignments a where a.id = new.assignment_id and a.is_published and (a.due_at is null or a.due_at >= now())) then
      raise exception 'Assignment is unavailable or past due';
    end if;
  else
    select max_score into top from public.assignments where id = new.assignment_id;
    if new.score is not null and (new.score < 0 or new.score > top) then raise exception 'Score is outside the allowed range'; end if;
    new.marked_by := auth.uid(); new.marked_at := now();
  end if;
  return new;
end $$;
create trigger check_submission before insert or update on public.submissions
  for each row execute function public.check_submission();

create function public.validate_academic_links() returns trigger
language plpgsql security definer set search_path = '' as $$
declare course_class uuid; student_class uuid;
begin
  if tg_table_name = 'assignments' and new.course_id is not null then
    select class_id into course_class from public.courses where id = new.course_id;
    if new.class_id is not null and course_class is not null and new.class_id <> course_class then raise exception 'Assignment class must match the selected course class'; end if;
  elsif tg_table_name = 'enrollments' then
    select class_id into course_class from public.courses where id = new.course_id;
    select class_id into student_class from public.profiles where id = new.student_id;
    if course_class is not null and student_class is distinct from course_class then raise exception 'Student must belong to the course class before enrolment'; end if;
  end if;
  return new;
end $$;
create trigger validate_assignment_academic_links before insert or update on public.assignments for each row execute function public.validate_academic_links();
create trigger validate_enrollment_academic_links before insert or update on public.enrollments for each row execute function public.validate_academic_links();

create function public.notify_student_when_marked() returns trigger
language plpgsql security definer set search_path = '' as $$
declare assignment_title text;
begin
  if new.score is distinct from old.score or new.feedback is distinct from old.feedback or new.corrections is distinct from old.corrections then
    select title into assignment_title from public.assignments where id = new.assignment_id;
    insert into public.notifications(user_id, title, body, href)
    values (new.student_id, 'Your work has been reviewed', 'Your submission for ' || coalesce(assignment_title, 'an assignment') || ' has new feedback.', '/student/results');
  end if;
  return new;
end $$;
create trigger submission_mark_notification after update on public.submissions
  for each row execute function public.notify_student_when_marked();

alter table public.profiles enable row level security;
alter table public.academic_terms enable row level security;
alter table public.classes enable row level security;
alter table public.courses enable row level security;
alter table public.enrollments enable row level security;
alter table public.assignments enable row level security;
alter table public.submissions enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

revoke all on public.profiles, public.academic_terms, public.classes, public.courses, public.enrollments, public.assignments, public.submissions, public.notifications, public.audit_logs from anon, authenticated;
grant select on public.profiles, public.academic_terms, public.classes, public.courses, public.enrollments, public.assignments, public.submissions, public.notifications to authenticated;
grant update (full_name, phone, role, class_id) on public.profiles to authenticated;
grant insert, update, delete on public.academic_terms, public.classes, public.courses, public.enrollments to authenticated;
grant insert, update, delete on public.assignments to authenticated;
grant insert (assignment_id, student_id, text_answer, files) on public.submissions to authenticated;
grant update (score, corrections, feedback) on public.submissions to authenticated;
grant update (read_at) on public.notifications to authenticated;

drop policy if exists "read own profile or teacher" on public.profiles;
create policy "profiles visible to owner staff" on public.profiles for select to authenticated using (id = auth.uid() or public.is_teacher());
create policy "students update own basic profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and role = public.current_role() and class_id is not distinct from public.current_class_id());
create policy "staff manage profiles" on public.profiles for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "signed in read academic terms" on public.academic_terms for select to authenticated using (true);
create policy "admins manage terms" on public.academic_terms for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "signed in read classes" on public.classes for select to authenticated using (true);
create policy "admins manage classes" on public.classes for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "signed in read published courses" on public.courses for select to authenticated using (public.is_teacher() or (is_published and (class_id is null or class_id = public.current_class_id())));
create policy "admins manage courses" on public.courses for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "read enrollments own or staff" on public.enrollments for select to authenticated using (student_id = auth.uid() or public.is_teacher());
create policy "admins manage enrollments" on public.enrollments for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "read published assignments" on public.assignments for select to authenticated using (
  public.is_teacher() or (
    is_published and
    (class_id is null or class_id = public.current_class_id()) and
    (course_id is null or exists (select 1 from public.enrollments e where e.student_id = auth.uid() and e.course_id = assignments.course_id) or exists (select 1 from public.courses c where c.id = assignments.course_id and (c.class_id is null or c.class_id = public.current_class_id())))
  )
);
create policy "teachers add assignments" on public.assignments for insert to authenticated with check (public.is_teacher() and created_by = auth.uid());
create policy "teachers update assignments" on public.assignments for update to authenticated using (public.is_teacher()) with check (public.is_teacher());
create policy "admins or teachers delete assignments" on public.assignments for delete to authenticated using (public.is_teacher());
create policy "read own submissions or teacher" on public.submissions for select to authenticated using (student_id = auth.uid() or public.is_teacher());
create policy "students submit own work" on public.submissions for insert to authenticated with check (
  student_id = auth.uid() and exists (
    select 1 from public.assignments a where a.id = assignment_id and a.is_published
      and (a.class_id is null or a.class_id = public.current_class_id())
      and (a.course_id is null or exists (select 1 from public.enrollments e where e.student_id = auth.uid() and e.course_id = a.course_id) or exists (select 1 from public.courses c where c.id = a.course_id and (c.class_id is null or c.class_id = public.current_class_id())))
  )
);
create policy "teachers mark" on public.submissions for update to authenticated using (public.is_teacher()) with check (public.is_teacher());
create policy "read own notifications" on public.notifications for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "mark own notifications read" on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "admins read audit logs" on public.audit_logs for select to authenticated using (public.is_admin());

create function public.notify_students_new_assignment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.is_published then
    insert into public.notifications(user_id, title, body, href)
    select p.id, 'New assignment published', new.title, '/student'
    from public.profiles p
    where p.role = 'student' and (new.class_id is null or p.class_id = new.class_id) and (new.course_id is null or exists (select 1 from public.enrollments e where e.student_id=p.id and e.course_id=new.course_id) or exists (select 1 from public.courses c where c.id=new.course_id and (c.class_id is null or c.class_id=p.class_id)));
  end if;
  return new;
end $$;
create trigger assignment_notification after insert on public.assignments for each row execute function public.notify_students_new_assignment();

create function public.write_audit_log() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_logs(actor_id, action, entity_type, entity_id, details)
  values (auth.uid(), tg_op, tg_table_name, coalesce(to_jsonb(new)->>'id', to_jsonb(old)->>'id'),
    jsonb_build_object('at', now()));
  if tg_op = 'DELETE' then return old; else return new; end if;
end $$;
create trigger audit_profile_changes after update on public.profiles for each row when (public.is_admin()) execute function public.write_audit_log();
create trigger audit_class_changes after insert or update or delete on public.classes for each row execute function public.write_audit_log();
create trigger audit_course_changes after insert or update or delete on public.courses for each row execute function public.write_audit_log();
create trigger audit_term_changes after insert or update or delete on public.academic_terms for each row execute function public.write_audit_log();
create trigger audit_assignment_changes after insert or update or delete on public.assignments for each row execute function public.write_audit_log();
create trigger audit_mark_changes after update on public.submissions for each row execute function public.write_audit_log();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('submissions', 'submissions', false, 10485760, array['image/*','audio/*','application/pdf','text/plain','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public = false, file_size_limit = 10485760;
create policy "students upload to own folder" on storage.objects for insert to authenticated with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "read own files or teacher" on storage.objects for select to authenticated using (bucket_id = 'submissions' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_teacher()));

-- Promote the first administrator manually after creating their account:
-- update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'your-admin-email@example.com');
