-- Run in a disposable database with Supabase auth/storage fixture schemas.
insert into public.categories(id,data) values('qa-category','{"slug":"qa-category","name":"QA category","active":true}');
insert into public.products(id,data) values('qa-product','{"slug":"qa-product","categoryId":"qa-category","active":true,"images":["https://example.com/old.webp"]}');
do $$ begin
 begin
 insert into public.categories(id,data) values('qa-duplicate','{"slug":"qa-category"}');
 raise exception 'Duplicate slug accepted';
 exception when unique_violation then null; end;
 begin
 insert into public.products(id,data) values('qa-orphan','{"slug":"qa-orphan","categoryId":"missing"}');
 raise exception 'Missing category accepted';
 exception when foreign_key_violation then null; end;
 begin
 delete from public.categories where id='qa-category';
 raise exception 'Linked category deleted';
 exception when foreign_key_violation then null; end;
end $$;
update public.products set data=jsonb_set(data,'{images}','["https://example.com/new.webp"]') where id='qa-product';
do $$ begin
 if not exists(select 1 from public.image_cleanup where url='https://example.com/old.webp') then raise exception 'Old image not queued';end if;
 if not public.catalog_image_used('https://example.com/new.webp') then raise exception 'Referenced image not protected';end if;
 if public.catalog_image_used('https://example.com/old.webp') then raise exception 'Unused image still referenced';end if;
end $$;
set local role anon;
do $$ begin
 begin perform * from public.products;raise exception 'Anonymous product read accepted';exception when insufficient_privilege then null;end;
 begin insert into public.settings values('public','{}');raise exception 'Anonymous write accepted';exception when insufficient_privilege then null;end;
 begin perform public.allow_admin_login(repeat('a',64));raise exception 'Anonymous RPC accepted';exception when insufficient_privilege then null;end;
end $$;
reset role;
set local role authenticated;
do $$ begin
 begin perform * from public.admin_sessions;raise exception 'User session read accepted';exception when insufficient_privilege then null;end;
 begin delete from public.products;raise exception 'User delete accepted';exception when insufficient_privilege then null;end;
end $$;
reset role;
set local role service_role;
do $$ begin
 for i in 1..10 loop
 if not public.allow_admin_login(repeat('a',64)) then raise exception 'Login prematurely blocked';end if;
 end loop;
 if public.allow_admin_login(repeat('a',64)) then raise exception 'Login rate limit bypassed';end if;
end $$;
reset role;
update public.admin_login_attempts set window_start=now()-interval '16 minutes';
do $$ begin
 if not public.allow_admin_login(repeat('a',64)) then raise exception 'Login window failed to reset';end if;
end $$;
delete from public.products where id='qa-product';
delete from public.categories where id='qa-category';
select 'PASS: SQL uniqueness, category integrity, cleanup references, private tables, role isolation and login rate limiting' as result;
