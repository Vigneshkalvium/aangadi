import { createClient } from '@supabase/supabase-js';
import { supabaseRuntime,bucketName } from './supabase-runtime';
const client=supabaseRuntime();
for(const table of ['categories','products','settings','admin_sessions','image_cleanup']) {
 const {error}=await client.from(table).select('*',{head:true,count:'exact'}).limit(1);
 if(error)throw Error(`${table}: schema access failed. Apply the SQL migration first.`);
}
const publicClient=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
for(const table of ['products','categories','settings','admin_sessions']) {
 const {error}=await publicClient.from(table).select('*').limit(1);
 if(!error)throw Error(`${table}: public database access unexpectedly allowed`);
 if(error.code!=='42501')throw Error(`${table}: could not confirm access isolation (${error.code})`);
}
const {data,error}=await client.storage.getBucket(bucketName());
if(error||!data.public)throw Error('Expected public catalog image bucket');
console.log('PASS schema access, public-key table isolation, public catalog image bucket. Next verify live admin sign-in, uploads and checkout in browser.');
