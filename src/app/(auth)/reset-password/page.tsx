import { AuthLayout } from "@/components/auth/auth-layout";
import { ResetPasswordForm } from "@/components/auth/auth-forms";

export const metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return <AuthLayout title="Choose a new password" description="Use at least 8 characters."><ResetPasswordForm /></AuthLayout>;
}
