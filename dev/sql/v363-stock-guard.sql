-- v363: تغيير المخزون من الكاشير لازم يطابق فواتير نفس الدفعة (طلب إياد 22/12/2026 بعد فحص الأمان).
-- قبل: أي حساب معه sale كان يقدر يبعت dq لحاله (ينقّص/يزيد مخزون بدون فاتورة) وما بينكتب بالسجل.
-- هلأ: لغير stk، مجموع dq لكل مادة = المبيعات − المرتجعات بالفواتير الجديدة اللي بنفس الدفعة. وفاتورة جديدة «ملغاة» بدها صلاحية void.
-- app_config.stock_guard: 'log' = بينكتب بالسجل وبيمر (الافتراضي)، 'enforce' = السيرفر بيرفض الدفعة كلها.
-- آمن للتشغيل أكثر من مرة، وما بيغيّر أي بيانات. الرجوع عنه: update public.app_config set v='"off"' where k='stock_guard';

create or replace function public.kv_stock_check(p_ops jsonb)
returns text language sql stable security definer set search_path to 'public' as $f$
  with ops as (
    select o from jsonb_array_elements(p_ops) o where o->>'t' = 'set' and jsonb_typeof(o->'o') = 'object'
  ), d as (
    select o->>'id' id, sum((o->>'dq')::numeric) q from ops
     where o->>'c' = 'items' and jsonb_typeof(o->'dq') = 'number' group by 1
  ), e as (
    select l->>'id' id,
           sum(case when coalesce(o->'o'->>'ret', 'false') in ('true', '1') then 1 else -1 end * (l->>'q')::numeric) q
      from ops
      cross join lateral jsonb_array_elements(case when jsonb_typeof(o->'o'->'lines') = 'array' then o->'o'->'lines' else '[]'::jsonb end) l
     where o->>'c' = 'invs' and jsonb_typeof(l->'q') = 'number'
       and coalesce(o->'o'->>'void', 'false') not in ('true', '1')
       and not exists (select 1 from public.kv k where k.coll = 'invs' and k.id = o->>'id')
     group by 1
  ), bad as (
    select 'stock ' || d.id || ' ' || d.q || ' <> ' || coalesce(e.q, 0) m from d left join e using (id)
     where abs(d.q - coalesce(e.q, 0)) > 0.001
    union all
    select 'new void ' || (o->>'id') from ops
     where o->>'c' = 'invs' and coalesce(o->'o'->>'void', 'false') in ('true', '1')
       and not exists (select 1 from public.kv k where k.coll = 'invs' and k.id = o->>'id')
  )
  select left(string_agg(m, '; '), 400) from bad
$f$;
revoke all on function public.kv_stock_check(jsonb) from public, anon, authenticated;

insert into public.app_config(k, v) values ('stock_guard', '"log"') on conflict (k) do nothing;

-- الفحص بينحط جوّا kv_batch2 نفسها، بعد فحص تكرار العملية وقبل أول كتابة
do $p$
declare s text := pg_get_functiondef('public.kv_batch2(jsonb,text,integer,text)'::regprocedure);
  a text := E'    for o in select * from jsonb_array_elements(p_ops) loop\n      i := i + 1;';
  n text := E'    if not coalesce(''stk'' = any(v_perms), false) then\n'
    || E'      v_err := public.kv_stock_check(p_ops);\n'
    || E'      if v_err is not null then\n'
    || E'        select v#>>''{}'' into v_t from public.app_config where k = ''stock_guard'';\n'
    || E'        if v_t = ''enforce'' then raise exception ''%'', v_err using errcode = ''P0422''; end if;\n'
    || E'        if v_t = ''log'' then\n'
    || E'          insert into public.audit_log(actor_role, kind, coll, rid, info)\n'
    || E'          values (public.app_role(), ''app'', ''items'', p_op, jsonb_build_object(''violation'', v_err));\n'
    || E'        end if;\n      end if;\n    end if;\n\n';
begin
  if position('kv_stock_check' in s) > 0 then return; end if;
  if (length(s) - length(replace(s, a, ''))) <> length(a) then raise exception 'kv_batch2 changed: anchor not found once'; end if;
  execute replace(s, a, n || a);
end $p$;
