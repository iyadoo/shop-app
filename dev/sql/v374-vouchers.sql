-- v374 (طلب إياد 2/1/2027): قسائم الهدايا (Gift Voucher) مجموعة جديدة vch بجدول kv.
-- بدونها المالك والمدير بس بيقدروا يصدروا ويشوفوا القسائم؛ معها: اللي معه «البيع» بيصدر، والتعديل/الإلغاء بدّه «edit»، والكل بيقرأ.
-- فواتير الرصيد ما بدها إشي (فاتورة مرتجع عادية). بتعدّل دالتين بس، ما بتلمس أي بيانات، وآمنة للتشغيل أكثر من مرة.
do $m$
declare a text := pg_get_functiondef('public.kv_need_perm(text,text,text,jsonb,jsonb,boolean,boolean)'::regprocedure);
        b text := pg_get_functiondef('public.kv_read_ok(text,text,jsonb,text[])'::regprocedure);
begin
  if a not like '%''vch''%' then
    if a not like '%    when c = ''holds''   then ''sale''%' then raise exception 'kv_need_perm changed'; end if;
    execute replace(a, '    when c = ''holds''   then ''sale''', E'    when c = ''holds''   then ''sale''\n    when c = ''vch''     then case when cur is null then ''sale'' else ''edit'' end');
  end if;
  if b not like '%''vch''%' then
    if b not like '%''holds'',''_del''%' then raise exception 'kv_read_ok changed'; end if;
    execute replace(b, '''holds'',''_del''', '''holds'',''vch'',''_del''');
  end if;
end $m$;
