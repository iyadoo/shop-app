-- الرجوع عن v372: دوال الترقيم زي ما كانت على السيرفر الحقيقي قبل 1/1/2027 (مع حجز الأرقام). للطوارئ بس.
CREATE OR REPLACE FUNCTION public.kv_inv_put2(p_id text, p_o jsonb, p_dev text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_rs boolean := p_o ? 'rs'; v_ser text; v_no text := p_o->>'no'; v_new bigint; v_bad boolean := false;
begin
  v_ser := case when v_rs then 'ret' else 'sale' end;
  perform pg_advisory_xact_lock(hashtext('kv_inv_no'));
  if v_no is not null and not exists (select 1 from public.kv where coll = 'invs' and id = p_id) then
    v_bad := exists (select 1 from public.kv where coll = 'invs' and id <> p_id and (data ? 'rs') = v_rs and data->>'no' = v_no)
          or (v_no ~ '^\d+$' and exists (select 1 from public.inv_blocks b where b.series = v_ser
                and v_no::bigint between b.first_no and b.last_no and b.device_id is distinct from p_dev));
    if v_bad then
      select greatest(
          coalesce((select max((data->>'no')::bigint) from public.kv where coll = 'invs' and (data ? 'rs') = v_rs and data->>'no' ~ '^\d+$'), 0),
          coalesce((select max(last_no) from public.inv_blocks where series = v_ser), 0)) + 1
        into v_new;
      p_o := jsonb_set(p_o, '{no}', to_jsonb(v_new));
    end if;
  end if;
  insert into public.kv(coll, id, data, updated_at) values ('invs', p_id, p_o, now())
  on conflict (coll, id) do update set data = excluded.data, updated_at = now();
  return p_o;
end $function$;

CREATE OR REPLACE FUNCTION public.inv_reserve(p_series text, p_n integer, p_dev text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_from bigint; v_to bigint;
begin
  if p_series not in ('sale','ret') then raise exception 'bad series' using errcode = 'P0422'; end if;
  if not public.has_perm(case when p_series = 'ret' then 'ret' else 'sale' end) then
    raise exception 'no permission' using errcode = 'P0403';
  end if;
  perform pg_advisory_xact_lock(hashtext('kv_inv_no'));
  select greatest(
      coalesce((select max(last_no) from public.inv_blocks where series = p_series), 0),
      coalesce((select max((data->>'no')::bigint) from public.kv where coll = 'invs'
                 and (data ? 'rs') = (p_series = 'ret') and data->>'no' ~ '^\d+$'), 0)) + 1
    into v_from;
  v_to := v_from + least(greatest(coalesce(p_n, 1), 1), 200) - 1;
  insert into public.inv_blocks(series, first_no, last_no, device_id) values (p_series, v_from, v_to, left(p_dev, 80));
  return jsonb_build_object('from', v_from, 'to', v_to);
end $function$;
