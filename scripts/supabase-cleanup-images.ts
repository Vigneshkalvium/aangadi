import { supabaseRuntime,bucketName } from './supabase-runtime';
const client=supabaseRuntime();
const {data:queue,error}=await client.from('image_cleanup').select('url,created_at').lt('created_at',new Date(Date.now()-86400000).toISOString()).limit(100);
if(error)throw Error(error.message);
for(const item of queue||[]) {
 const url=new URL(item.url);const prefix=`/storage/v1/object/public/${bucketName()}/`;
 if(url.origin!==new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin||!url.pathname.startsWith(prefix)) {console.log('Skipped non-Supabase image');continue;}
 const {data:used,error:check}=await client.rpc('catalog_image_used',{image_url:item.url});if(check)throw Error(check.message);
 if(used)continue;
 const name=decodeURIComponent(url.pathname.slice(prefix.length));
 const {error:removeError}=await client.storage.from(bucketName()).remove([name]);if(removeError)throw Error(removeError.message);
 const {error:queueError}=await client.from('image_cleanup').delete().eq('url',item.url);if(queueError)throw Error(queueError.message);
}
console.log('Removed unreferenced queued images older than 24 hours. Newly uploaded unsaved files require a separate audit.');
