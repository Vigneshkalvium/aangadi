import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { supabaseRuntime,bucketName } from './supabase-runtime';
import { productSchema,categorySchema,settingsSchema } from '../src/lib/validation';
const file=process.argv[2];if(!file)throw Error('Pass work/supabase-migration-.../manifest.json');
const backup=JSON.parse(await readFile(file,'utf8'));
const client=supabaseRuntime();const storage=client.storage.from(bucketName());const converted=new Map<string,string>();
async function image(url:string) {
  if(!url)return url;if(converted.has(url))return converted.get(url)!;
  const filename=backup.images[url];
  if(!filename || path.basename(filename)!==filename)throw Error('Image missing from local backup. Export with emulator running first.');
  const bytes=await sharp(await readFile(path.join(path.dirname(file),filename))).resize({width:1400,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:80}).toBuffer();
  const name=`migration/${randomUUID()}.webp`;const {error}=await storage.upload(name,bytes,{contentType:'image/webp',cacheControl:'31536000'});if(error)throw Error(error.message);
  const result=storage.getPublicUrl(name).data.publicUrl;converted.set(url,result);return result;
}
for(const kind of ['categories','products','settings']) {
 for(const entry of backup[kind]||[]) {
  const {data:existing,error:check}=await client.from(kind).select('id').eq('id',entry.id).maybeSingle();if(check)throw Error(check.message);if(existing)continue;
  const data=entry.data;
  if(data.images)data.images=await Promise.all(data.images.map(image));if(data.cardImage)data.cardImage=await image(data.cardImage);if(data.image)data.image=await image(data.image);
  const parsed=kind==='products'?productSchema.parse(data):kind==='categories'?categorySchema.parse(data):settingsSchema.parse(data);
  const {error}=await client.from(kind).insert({id:entry.id,data:{...parsed,...(data.archived?{archived:true}: {})}});if(error)throw Error(error.message);
 }
}
console.log('Imported backup without overwriting existing Supabase records. Restart/revalidate app catalogue.');
