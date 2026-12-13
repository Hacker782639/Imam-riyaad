-- IRIF Academy: teacher media and voice attachments on assignments.
-- Safe to run on an existing IRIF Academy database.
alter table public.assignments
  add column if not exists attachments text[] not null default '{}';

-- Teachers may upload into their own folder in the existing private bucket.
drop policy if exists "teachers upload assignment materials" on storage.objects;
create policy "teachers upload assignment materials"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'submissions'
  and public.is_teacher()
  and (storage.foldername(name))[1] = auth.uid()::text
  and (storage.foldername(name))[2] = 'assignments'
);

-- Students may read only files explicitly attached to assignments they can access.
drop policy if exists "students read assigned teaching materials" on storage.objects;
create policy "students read assigned teaching materials"
on storage.objects for select to authenticated
using (
  bucket_id = 'submissions'
  and exists (
    select 1 from public.assignments a
    where name = any(a.attachments)
      and a.is_published
      and (a.class_id is null or a.class_id = public.current_class_id())
      and (
        a.course_id is null
        or exists (select 1 from public.enrollments e where e.student_id = auth.uid() and e.course_id = a.course_id)
        or exists (select 1 from public.courses c where c.id = a.course_id and (c.class_id is null or c.class_id = public.current_class_id()))
      )
  )
);
