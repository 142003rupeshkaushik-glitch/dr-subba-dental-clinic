-- =====================================================================
-- Dr Subba's Dental Clinic — appointment_leads
-- Public (anon) visitors may INSERT an enquiry and nothing else.
-- No one can read, update or delete leads through the public API.
-- Staff view leads in the Supabase Dashboard (Table Editor), which
-- uses privileged access and is not affected by these restrictions.
-- =====================================================================

create table if not exists public.appointment_leads (
  id             uuid primary key default gen_random_uuid(),
  full_name      text not null,
  phone          text not null,
  email          text,
  treatment      text not null,
  preferred_date date not null,
  preferred_time text not null,
  message        text,
  created_at     timestamptz not null default now(),
  status         text not null default 'new',

  constraint appointment_leads_name_chk
    check (char_length(btrim(full_name)) between 2 and 80),
  constraint appointment_leads_phone_chk
    check (phone ~ '^\+91[6-9][0-9]{9}$'),
  constraint appointment_leads_email_chk
    check (email is null or (char_length(email) <= 120 and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$')),
  constraint appointment_leads_treatment_chk
    check (treatment in (
      'Root Canal Treatment', 'Dental Implants', 'Crowns and Bridges', 'Dental Fillings',
      'Dental Laminates', 'Inlays and Onlays', 'General Dental Consultation', 'Other / Not sure'
    )),
  constraint appointment_leads_time_chk
    check (preferred_time in (
      '10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','12:30 PM','1:00 PM',
      '5:00 PM','5:30 PM','6:00 PM','6:30 PM','7:00 PM','7:30 PM'
    )),
  constraint appointment_leads_message_chk
    check (message is null or char_length(message) <= 1000),
  constraint appointment_leads_status_chk
    check (status in ('new', 'contacted', 'booked', 'closed', 'spam'))
);

comment on table public.appointment_leads is
  'Website appointment enquiries. Contains personal data — never expose via SELECT to anon/authenticated.';

create index if not exists appointment_leads_created_at_idx on public.appointment_leads (created_at desc);
create index if not exists appointment_leads_phone_created_idx on public.appointment_leads (phone, created_at desc);

-- ---------------------------------------------------------------------
-- Server-side validation + spam protection (runs for every insert)
-- ---------------------------------------------------------------------
create or replace function public.appointment_leads_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  today_ist date := (now() at time zone 'Asia/Kolkata')::date;
  recent_same_phone int;
  recent_total int;
begin
  -- Server owns these fields; ignore anything the client sends.
  new.id         := gen_random_uuid();
  new.created_at := now();
  new.status     := 'new';

  -- Normalise text
  new.full_name := btrim(regexp_replace(new.full_name, '\s+', ' ', 'g'));
  new.email     := nullif(lower(btrim(coalesce(new.email, ''))), '');
  new.message   := nullif(btrim(coalesce(new.message, '')), '');

  -- Date rules: today (IST) .. +90 days, not Sunday
  if new.preferred_date < today_ist or new.preferred_date > today_ist + 90 then
    raise exception 'invalid_date' using errcode = '22008';
  end if;
  if extract(isodow from new.preferred_date) = 7 then
    raise exception 'invalid_date_sunday' using errcode = '22008';
  end if;

  -- Reject links in free text (common spam pattern)
  if new.message ~* '(https?://|www\.)' or new.full_name ~* '(https?://|www\.)' then
    raise exception 'invalid_content' using errcode = '23514';
  end if;

  -- Rate limits: max 3 enquiries per phone per 24h; max 30 site-wide per 10 min
  select count(*) into recent_same_phone
    from public.appointment_leads
   where phone = new.phone and created_at > now() - interval '24 hours';
  if recent_same_phone >= 3 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  select count(*) into recent_total
    from public.appointment_leads
   where created_at > now() - interval '10 minutes';
  if recent_total >= 30 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

revoke all on function public.appointment_leads_before_insert() from public;

drop trigger if exists appointment_leads_before_insert on public.appointment_leads;
create trigger appointment_leads_before_insert
  before insert on public.appointment_leads
  for each row execute function public.appointment_leads_before_insert();

-- ---------------------------------------------------------------------
-- Row Level Security: insert-only for the public
-- ---------------------------------------------------------------------
alter table public.appointment_leads enable row level security;
alter table public.appointment_leads force row level security;

revoke all on table public.appointment_leads from anon, authenticated;

-- Column-level grant: clients may only supply these columns
grant insert (full_name, phone, email, treatment, preferred_date, preferred_time, message)
  on table public.appointment_leads to anon, authenticated;

drop policy if exists "Public can submit appointment enquiries" on public.appointment_leads;
create policy "Public can submit appointment enquiries"
  on public.appointment_leads
  for insert
  to anon, authenticated
  with check (status = 'new');

-- Intentionally NO select / update / delete policies.
