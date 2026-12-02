-- POS BY IYAD — الدفعة 2 (v227)
-- 1) حركة المخزون بتنجمع بقاعدة البيانات بدل ما تنكتب الكمية فوق بعض
-- 2) رقم الفاتورة ما بيتكرر لو جهازين باعوا بنفس اللحظة
-- 3) حماية من تكرار نفس العملية لو انقطع النت ورجع البرنامج يعيدها
-- آمن للتشغيل أكثر من مرة. ما بيغيّر أي بيانات موجودة.

create table if not exists public.kv_ops (
  id text primary key,
  at timestamptz not null default now()
);
alter table public.kv_ops enable row level security;
grant select, insert on table public.kv_ops to authenticated;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='kv_ops' and policyname='auth full access') then
    create policy "auth full access" on public.kv_ops for all to authenticated using (true) with check (true);
  end if;
end $$;

create index if not exists kv_updated_at_idx on public.kv (updated_at);

-- مادة: الكمية = كمية السيرفر + الفرق، وباقي الحقول من الجهاز
create or replace function public.kv_item_apply(p_id text, p_o jsonb, p_dq numeric, p_op text)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare r jsonb;
begin
  insert into public.kv_ops(id) values (p_op) on conflict do nothing;
  if not found then
    select data into r from public.kv where coll = 'items' and id = p_id;
    return r;
  end if;
  update public.kv
     set data = (p_o - 'qty') || jsonb_build_object('qty', round(coalesce((data->>'qty')::numeric, 0) + coalesce(p_dq, 0), 3)),
         updated_at = now()
   where coll = 'items' and id = p_id
  returning data into r;
  if r is null then
    insert into public.kv(coll, id, data, updated_at) values ('items', p_id, p_o, now())
    returning data into r;
  end if;
  return r;
end $$;

-- فاتورة: إذا جديدة ورقمها مستخدم بنفس التسلسل، بتاخد الرقم الجاي
create or replace function public.kv_inv_put(p_id text, p_o jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare v_rs boolean := p_o ? 'rs'; v_no text := p_o->>'no'; v_new bigint;
begin
  perform pg_advisory_xact_lock(hashtext('kv_inv_no'));
  if v_no is not null
     and not exists (select 1 from public.kv where coll = 'invs' and id = p_id)
     and exists (select 1 from public.kv where coll = 'invs' and id <> p_id and (data ? 'rs') = v_rs and data->>'no' = v_no) then
    select coalesce(max((data->>'no')::bigint), 0) + 1 into v_new
      from public.kv where coll = 'invs' and (data ? 'rs') = v_rs and data->>'no' ~ '^\d+$';
    p_o := jsonb_set(p_o, '{no}', to_jsonb(v_new));
  end if;
  insert into public.kv(coll, id, data, updated_at) values ('invs', p_id, p_o, now())
  on conflict (coll, id) do update set data = excluded.data, updated_at = now();
  return p_o;
end $$;

grant execute on function public.kv_item_apply(text, jsonb, numeric, text) to authenticated;
grant execute on function public.kv_inv_put(text, jsonb) to authenticated;
revoke execute on function public.kv_item_apply(text, jsonb, numeric, text) from anon, public;
revoke execute on function public.kv_inv_put(text, jsonb) from anon, public;
