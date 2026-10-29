import { LoginForm } from "@/components/admin/login-form";
import { configured } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Store Studio · Admin sign in",
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <LoginForm
      ready={configured()}
    />
  );
}
