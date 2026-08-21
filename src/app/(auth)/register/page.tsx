import { AuthLayout } from "@/components/auth/auth-layout";
import { RegisterForm } from "@/components/auth/auth-forms";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return <AuthLayout title="Create an account" description="Register securely with Sakay Na."><RegisterForm /></AuthLayout>;
}
