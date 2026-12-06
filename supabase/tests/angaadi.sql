insert into auth.users(id) values ('12345678-0000-4000-8000-123456789abc');
set local role service_role;
select public.angaadi_seed('{"shop":{"slug":"toys"},"categories":[{"id":"wood","name":"Wood"}],
  "products":[{"id":"train","categoryId":"wood","name":"Train","price":899,"stock":12,"active":true}]}'::jsonb);
select public.angaadi_seed('{"shop":{"slug":"bakery"},"categories":[{"id":"cakes","name":"Cakes"}],
  "products":[{"id":"truffle","categoryId":"cakes","price":799,"active":true}]}'::jsonb);
insert into public.angaadi_memberships values ('toys','12345678-0000-4000-8000-123456789abc');

do $$
declare
  actor uuid := '12345678-0000-4000-8000-123456789abc';
  updated jsonb;
begin
  updated := public.angaadi_change('toys', actor, '{"type":"save-product","product":{"id":"train","categoryId":"wood","price":399,"active":true}}');
  assert (updated#>>'{products,0,price}')::int = 399, 'Save must return the new price';
  assert (public.angaadi_read('toys')#>>'{products,0,price}')::int = 399, 'A public read must see the new price';

  perform public.angaadi_change('toys', actor, '{"type":"save-product","product":{"id":"new","categoryId":"wood","price":100,"active":false}}');
  assert jsonb_array_length(public.angaadi_read('toys')->'products') = 1, 'Hidden products must not be public';
  assert jsonb_array_length(public.angaadi_read('toys', true)->'products') = 2, 'Admin must see hidden products';

  begin
    perform public.angaadi_change('toys', actor, '{"type":"save-product","product":{"id":"foreign","categoryId":"cakes"}}');
    raise exception 'Cross-shop categories must fail';
  exception when foreign_key_violation then null;
  end;

  begin
    perform public.angaadi_change('bakery', actor, '{"type":"reset"}');
    raise exception 'A member of Toys must not be allowed to reset Bakery';
  exception when insufficient_privilege then null;
  end;

  perform public.angaadi_change('toys', actor, '{"type":"delete-product","id":"train"}');
  updated := public.angaadi_change('toys', actor, '{"type":"reset"}');
  assert jsonb_array_length(updated->'products') = 1, 'Reset must remove added products';
  assert (updated#>>'{products,0,price}')::int = 899, 'Reset must restore deleted products and the original price';
  assert (updated#>>'{products,0,stock}')::int = 12, 'Reset must restore stock';
  assert updated = public.angaadi_change('toys', actor, '{"type":"reset"}'), 'Reset must be repeatable';
  assert (public.angaadi_read('bakery')#>>'{products,0,price}')::int = 799, 'Bakery must remain unchanged';
end $$;

reset role;
set local role authenticated;
do $$
begin
  begin
    perform public.angaadi_read('toys', true);
    raise exception 'Browser roles must not access hidden catalogue data directly';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.angaadi_change('toys','12345678-0000-4000-8000-123456789abc','{"type":"reset"}');
    raise exception 'Browser roles must not execute the reset RPC';
  exception when insufficient_privilege then null;
  end;
end $$;
