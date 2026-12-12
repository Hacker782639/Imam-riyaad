# IRIF Academy

**Imam Riyaad Islamic Foundation — Knowledge · Compassion · Service**

IRIF Academy is the foundation's authenticated learning platform. It includes student submissions and results, shared teacher assessment, academic administration, class/course organisation, academic terms, private file storage, and in-app notifications.

## What's included

- Public foundation landing page and student sign-up/login.
- Supabase Auth session refresh, password reset routes and protected role workspaces.
- Student workspace: assignments, course list, submission history, results, feedback, profile and notifications.
- Teacher workspace: shared student/submission access, assignment publishing, class/course/term targeting, marking, corrections and feedback.
- Admin workspace: student/staff role management, class placement, class/course setup, course enrolments, academic terms and audit-log view.
- Supabase Row Level Security, private submission bucket and signed file URLs.
- In-app alerts when a new assignment is published and when a teacher marks or updates a submission.

## 1. Supabase setup

Create a Supabase project at https://supabase.com.

- For a **new empty database**, open SQL Editor and run all of `supabase/schema.sql`.
- If you already ran the earlier IRIF schema and have real accounts/submissions, run `supabase/upgrade-existing.sql` instead. It is designed to preserve the existing records. Do not run the fresh schema over an existing installation.
- In Authentication → URL Configuration, set the Site URL to your local URL during development (`http://localhost:3000`) and add the callback URL. Add the production domain later before launch.
- For real student password-reset and confirmation emails, configure custom SMTP in Supabase Auth. The built-in mail service is rate-limited and is not suitable for an academy-wide rollout. Do not disable email confirmation for a public launch unless you have deliberately chosen that policy.

### Create the first administrator

1. Register the administrator through the normal `/signup` page.
2. In Supabase SQL Editor, run this with the administrator's actual email:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'admin@example.com');
```

3. Log out and back in. The administrator will be sent to `/admin`.
4. Use the admin workspace to promote teachers, create classes/courses/terms, place students in classes and enrol students in courses.

New public registrations are always students. Never expose the Supabase service-role key in the browser or `.env.local`.

## 2. Local development (Termux or desktop)

```bash
npm install
cp .env.example .env.local
```

Set these values in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Then run:

```bash
npm run dev
```

Open `http://localhost:3000`. On Termux/Android, if Turbopack fails, use:

```bash
npm run dev -- --webpack
```

## 3. Production checklist

Before public launch:

- Run the correct SQL script and verify all policies in Supabase.
- Configure custom SMTP and test signup, email confirmation, forgot-password and password-reset on a real mailbox.
- Set the production Site URL and exact auth callback URL in Supabase.
- Add the two public Supabase environment variables to the hosting provider.
- Deploy a preview first, then test student, teacher and admin accounts independently.
- Test uploads, private signed links, file size/type restrictions, grading, feedback notifications, class targeting and access denial between student accounts.
- Add a privacy notice, safeguarding/contact details, retention policy and academy-approved terms before accepting real student data, especially for minors.
- Set up backups and monitor Supabase usage, logs and email deliverability.

The app is prepared for deployment but is **not live until the owner supplies Supabase credentials, applies the database SQL, configures email and completes the review/testing checklist**. No external account has been provisioned or published by this code package.

## Routes

- Public: `/`, `/signup`, `/login`, `/forgot-password`, `/reset-password`
- Student: `/student`, `/student/courses`, `/student/results`, `/student/profile`, `/student/notifications`
- Teacher: `/teacher`, `/teacher/assignments`, `/teacher/students`
- Administration: `/admin`, `/admin/students`, `/admin/academics`, `/admin/terms`, `/admin/audit`

## Environment and security

Only the Supabase project URL and publishable/anon key belong in the public environment variables used here. Keep service-role keys, SMTP credentials and any other secrets in their respective server-side provider settings. RLS is the security boundary; UI visibility is not an authorization mechanism.
