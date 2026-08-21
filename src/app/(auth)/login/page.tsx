import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "@/components/auth/auth-forms";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return <AuthLayout title="Welcome back" description="Sign in to your Sakay Na account."><LoginForm /></AuthLayout>;
}
