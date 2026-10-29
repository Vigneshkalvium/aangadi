import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { supabaseRuntime, bucketName } from './supabase-runtime';
import { sampleProducts, sampleCategories } from '../src/lib/sample-catalog';
import { productSchema, categorySchema } from '../src/lib/validation';
const client = supabaseRuntime();
const storage = client.storage.from(bucketName());
const uploaded = new Map<string,string>();
async function upload(source: string) {
  if (uploaded.has(source)) return uploaded.get(source)!;
  if (!/^\/design\/[a-f0-9]+\.(png|jpg)$/.test(source)) throw Error('Unexpected sample image');
  const name = `samples/${randomUUID()}.webp`;
  const bytes = await sharp(await readFile(path.join(process.cwd(), 'public', source))).resize({width:1400,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:80}).toBuffer();
  const { error } = await storage.upload(name,bytes,{contentType:'image/webp',cacheControl:'31536000'});
  if(error) throw Error(error.message);
  const url=storage.getPublicUrl(name).data.publicUrl; uploaded.set(source,url); return url;
}
for (const [kind, values] of [['categories',sampleCategories],['products',sampleProducts]] as const) {
  for (const item of values) {
    const {data: existing,error: checkError}=await client.from(kind).select('id').eq('id',item.id).maybeSingle();
    if(checkError) throw Error(checkError.message);
    if(existing) {console.log(`Preserved ${kind}/${item.id}`);continue;}
    const value = structuredClone(item);
    if ('images' in value) {
      value.images = await Promise.all(value.images.map(upload));
      if(value.cardImage) value.cardImage = await upload(value.cardImage);
    } else if(value.image) value.image = await upload(value.image);
    const parsed = kind === 'products' ? productSchema.parse(value) : categorySchema.parse(value);
    const {error}=await client.from(kind).insert({id:item.id,data:parsed});
    if(error) throw Error(error.message);
    console.log(`Imported ${kind}/${item.id}`);
  }
}
console.log('Sample import complete; existing products and store settings were preserved.');
