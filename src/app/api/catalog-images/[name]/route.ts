export async function GET() {
  return new Response("Legacy emulator image. Import the catalogue into Supabase to migrate it.", { status: 404 });
}
