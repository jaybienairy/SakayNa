import { AuthLayout } from "@/components/auth/auth-layout";
import { ForgotPasswordForm } from "@/components/auth/auth-forms";

export const metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return <AuthLayout title="Reset your password" description="We will send a secure reset link to your email address."><ForgotPasswordForm /></AuthLayout>;
}
