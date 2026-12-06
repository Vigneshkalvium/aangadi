import { createClient } from "@supabase/supabase-js";
import { isStoreAdmin } from "../src/lib/admin-role";
import { demoCatalogues } from "../src/lib/angaadi/seed";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw Error("Set the dedicated demo Supabase URL and secret key first.");
const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const owner = process.argv[2];
if (owner) {
  const { data, error } = await client.auth.admin.getUserById(owner);
  if (error || !data.user || !isStoreAdmin(data.user)) {
    throw Error("Use the UUID of a provisioned SheFits admin in the demo Supabase project.");
  }
}
for (const reference of demoCatalogues) {
  const { error } = await client.rpc("angaadi_seed", { reference });
  if (error) throw Error(`Seeding ${reference.shop.slug}: ${error.message}`);
}
if (owner) {
  const memberships = demoCatalogues.map(({ shop }) => ({ shop_slug: shop.slug, user_id: owner }));
  const { error } = await client.from("angaadi_memberships").upsert(memberships);
  if (error) throw Error(error.message);
}
console.log("Angaadi shops are ready. Any existing catalogue changes were preserved.");
