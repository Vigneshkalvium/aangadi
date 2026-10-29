import { supabaseRuntime } from './supabase-runtime';
const client = supabaseRuntime();
const email = process.env.SUPABASE_ADMIN_EMAIL?.trim();
const password = process.env.SUPABASE_ADMIN_PASSWORD;
if (!email || !password || password.length < 12) throw Error('Set SUPABASE_ADMIN_EMAIL and a unique SUPABASE_ADMIN_PASSWORD of at least 12 characters.');
// Create-only: never overwrite an existing user's password or privileges implicitly.
const { data, error } = await client.auth.admin.createUser({ email, password, email_confirm: true, app_metadata: { role: 'admin' } });
if (error) throw Error(error.message);
console.log(`Created Supabase store admin ${data.user.id}. Remove provisioning password from .env.local.`);
