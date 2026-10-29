// One-time emulator-only REST backup, independent of Firebase SDKs.
import { mkdir,writeFile,readFile,readdir } from 'node:fs/promises';
const project=process.env.FIREBASE_PROJECT_ID;
const firestore=process.env.FIRESTORE_EMULATOR_HOST;
const storage=process.env.FIREBASE_STORAGE_EMULATOR_HOST;
const bucket=process.env.FIREBASE_STORAGE_BUCKET;
if(project!=='demo-shefits-local'||![firestore,storage].every(v=>/^(127\.0\.0\.1|localhost):\d+$/.test(v||''))||!bucket)throw Error('Local emulator only');
const dir=`work/supabase-migration-${Date.now()}`;await mkdir(dir,{recursive:true});
function decode(v:Record<string,unknown>):unknown {
 if('mapValue' in v)return Object.fromEntries(Object.entries((v.mapValue as {fields?:Record<string,Record<string,unknown>>}).fields||{}).map(([k,x])=>[k,decode(x)]));
 if('arrayValue' in v)return ((v.arrayValue as {values?:Record<string,unknown>[]}).values||[]).map(decode);
 if('integerValue' in v)return Number(v.integerValue);
 return Object.values(v)[0];
}
const result:Record<string,unknown>={};const images:Record<string,string>={};
for(const collection of ['categories','products','settings']) {
 const values=[];let page='';
 do {
  const url=`http://${firestore}/v1/projects/${project}/databases/(default)/documents/${collection}?pageSize=100${page?'&pageToken='+encodeURIComponent(page):''}`;
  const response=await fetch(url,{headers:{Authorization:'Bearer owner'},signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error('Emulator backup failed');
  const data=await response.json();page=data.nextPageToken||'';
  for(const doc of data.documents||[]) {
   const payload=decode({mapValue:{fields:doc.fields}}) as Record<string,unknown>;
   values.push({id:doc.name.split('/').pop(),data:payload});
   for(const source of [...(Array.isArray(payload.images)?payload.images:[]),payload.image,payload.cardImage].filter((v):v is string=>typeof v==='string'&&!!v)) {
    if(images[source])continue;const match=/^\/api\/catalog-images\/([a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp))$/.exec(source);if(!match)continue;
    let bytes: Buffer;
    try {
      const file=await fetch(`http://${storage}/v0/b/${encodeURIComponent(bucket)}/o/${encodeURIComponent('catalog/'+match[1])}?alt=media`,{headers:{Authorization:'Bearer owner'},signal:AbortSignal.timeout(3000)});
      if(!file.ok)throw Error();bytes=Buffer.from(await file.arrayBuffer());
    } catch {
      const base='work/firebase-data/storage_export';let blob='';
      for(const entry of await readdir(base+'/metadata')) {
        const metadata=JSON.parse(await readFile(base+'/metadata/'+entry,'utf8'));
        if(metadata.bucket===bucket && metadata.name==='catalog/'+match[1]) {blob=entry.replace(/\.json$/,'');break;}
      }
      if(!blob)throw Error('Image missing in emulator and saved export');
      bytes=await readFile(base+'/blobs/'+blob);
    }
    await writeFile(`${dir}/${match[1]}`,bytes);images[source]=match[1];
   }
  }
 } while(page);
 result[collection]=values;
}
await writeFile(`${dir}/manifest.json`,JSON.stringify({...result,images},null,2));
console.log(`Saved catalogue, settings and images to ${dir}/manifest.json`);
