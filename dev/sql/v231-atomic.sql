-- POS BY IYAD — v231: كل اللي بتعمله العملية الوحدة (بيع، مرتجع، إلغاء، مشتريات) بينحفظ مرة وحدة
-- يا بينجح كله يا ما بيصير إشي. آمن للتشغيل أكثر من مرة، وما بيغيّر أي بيانات موجودة.
create or replace function public.kv_batch(p_ops jsonb, p_op text)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare o jsonb; r jsonb; res jsonb := '[]'::jsonb; v_c text; v_id text; i int := 0;
begin
  insert into public.kv_ops(id) values (p_op) on conflict do nothing;
  if not found then return '[]'::jsonb; end if;
  for o in select * from jsonb_array_elements(p_ops) loop
    i := i + 1; v_c := o->>'c'; v_id := o->>'id';
    if o->>'t' = 'del' then
      delete from public.kv where coll = v_c and id = v_id;
      if left(v_c, 1) <> '_' then
        insert into public.kv(coll, id, data, updated_at)
        values ('_del', v_c || '|' || v_id, jsonb_build_object('c', v_c, 'id', v_id, 'ts', (o->>'ts')::bigint), now())
        on conflict (coll, id) do update set data = excluded.data, updated_at = now();
      end if;
    elsif v_c = 'invs' then
      r := public.kv_inv_put(v_id, o->'o');
      res := res || jsonb_build_array(jsonb_build_object('c', v_c, 'id', v_id, 'data', r));
    elsif v_c = 'items' and o->'dq' is not null and jsonb_typeof(o->'dq') = 'number' then
      r := public.kv_item_apply(v_id, o->'o', (o->>'dq')::numeric, p_op || ':' || i);
      res := res || jsonb_build_array(jsonb_build_object('c', v_c, 'id', v_id, 'data', r));
    else
      insert into public.kv(coll, id, data, updated_at) values (v_c, v_id, o->'o', now())
      on conflict (coll, id) do update set data = excluded.data, updated_at = now();
    end if;
  end loop;
  return res;
end $$;
grant execute on function public.kv_batch(jsonb, text) to authenticated;
revoke execute on function public.kv_batch(jsonb, text) from anon, public;
