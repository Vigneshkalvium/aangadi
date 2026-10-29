export function isStoreAdmin(user: { app_metadata?: Record<string, unknown>; banned_until?: string; deleted_at?: string }) {
  return user.app_metadata?.role === "admin" && !user.deleted_at && !(user.banned_until && Date.parse(user.banned_until) > Date.now());
}
