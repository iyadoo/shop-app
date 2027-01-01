-- v372 (طلب إياد 1/1/2027): إلغاء حجز أرقام الفواتير لكل جهاز (كان جهاز ثاني يبيّن 5012 وآخر فاتورة 4993).
-- الرقم = أكبر رقم فاتورة + 1. السيرفر بيغيّر الرقم بس إذا انحفظت فاتورة ثانية بنفس الرقم (جهازين باعوا بنفس اللحظة أو بدون نت).
-- ما بيغيّر أي بيانات: جدول inv_blocks بيضل زي ما هو بس ما عاد حدا بيقرأه. آمن للتشغيل أكثر من مرة.
create or replace function public.kv_inv_put2(p_id text, p_o jsonb, p_dev text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare v_rs boolean := p_o ? 'rs'; v_no text := p_o->>'no'; v_new bigint;
begin
  perform pg_advisory_xact_lock(hashtext('kv_inv_no'));
  if v_no is not null and not exists (select 1 from public.kv where coll = 'invs' and id = p_id)
     and exists (select 1 from public.kv where coll = 'invs' and id <> p_id and (data ? 'rs') = v_rs and data->>'no' = v_no) then
    select coalesce(max((data->>'no')::bigint), 0) + 1 into v_new
      from public.kv where coll = 'invs' and (data ? 'rs') = v_rs and data->>'no' ~ '^\d+$';
    p_o := jsonb_set(p_o, '{no}', to_jsonb(v_new));
  end if;
  insert into public.kv(coll, id, data, updated_at) values ('invs', p_id, p_o, now())
  on conflict (coll, id) do update set data = excluded.data, updated_at = now();
  return p_o;
end $function$;

-- نسخة قديمة من البرنامج لسا بتطلب حجز ← بترجعلها «ما في صلاحية» فبتكمّل بأكبر رقم + 1 بدون حجز
create or replace function public.inv_reserve(p_series text, p_n integer, p_dev text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
begin
  raise exception 'reservation off' using errcode = 'P0403';
end $function$;
