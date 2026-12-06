-- POS BY IYAD — v253: سجل التدقيق (_audit) ما بينمسح ولا بيتعدّل
-- الإضافة مسموحة زي قبل. أي محاولة مسح أو تعديل لسطر بالسجل بتنتجاهل بهدوء (السطر بيضل زي ما هو)،
-- عشان ما يوقف البرنامج ولا الاسترجاع. آمن للتشغيل أكثر من مرة، وما بيغيّر أي بيانات موجودة.
create or replace function public.kv_audit_lock()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if old.coll = '_audit' then
    return null; -- تجاهل المسح/التعديل
  end if;
  if tg_op = 'UPDATE' and new.coll = '_audit' then
    return null; -- ممنوع تحويل سطر عادي لسطر بالسجل
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

drop trigger if exists kv_audit_lock on public.kv;
create trigger kv_audit_lock
  before update or delete on public.kv
  for each row execute function public.kv_audit_lock();

revoke truncate on table public.kv from anon, authenticated;
