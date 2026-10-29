import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isCatalogImage } from '../src/lib/catalog-image-url';
import { isStoreAdmin } from '../src/lib/admin-role';
test('Supabase images are restricted to the configured project and public catalog path', () => {
 const before=process.env.NEXT_PUBLIC_SUPABASE_URL;
 process.env.NEXT_PUBLIC_SUPABASE_URL='https://example.supabase.co';
 try {
 assert.equal(isCatalogImage('https://example.supabase.co/storage/v1/object/public/catalog/products/photo.webp'),true);
 for(const url of ['https://evil.supabase.co/storage/v1/object/public/catalog/photo.webp','https://example.supabase.co/storage/v1/object/public/private/photo.webp','https://example.supabase.co.evil.test/storage/v1/object/public/catalog/photo.webp','https://example.supabase.co/storage/v1/object/public/catalog/../private/photo.webp','https://example.supabase.co/storage/v1/object/public/catalog/photo.svg','https://example.supabase.co/storage/v1/object/public/catalog/photo.webp?token=secret','https://user:password@example.supabase.co/storage/v1/object/public/catalog/photo.webp']) assert.equal(isCatalogImage(url),false,url);
 } finally { if(before===undefined)delete process.env.NEXT_PUBLIC_SUPABASE_URL;else process.env.NEXT_PUBLIC_SUPABASE_URL=before; }
});
test('Supabase admin roles must be server-managed and current', () => {
 assert.equal(isStoreAdmin({app_metadata:{role:'admin'}}),true);
 assert.equal(isStoreAdmin({app_metadata:{role:'customer'}}),false);
 assert.equal(isStoreAdmin({}),false);
 assert.equal(isStoreAdmin({app_metadata:{role:'admin'},banned_until:new Date(Date.now()+60000).toISOString()}),false);
 assert.equal(isStoreAdmin({app_metadata:{role:'admin'},deleted_at:new Date().toISOString()}),false);
});
