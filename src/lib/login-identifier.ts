export function loginEmail(identifier: string, localEmulator: boolean) {
  const value = identifier.trim();
  return localEmulator && value.toLowerCase() === "admin"
    ? "admin.local@shefits.test"
    : value;
}
