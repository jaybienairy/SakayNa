"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { register, requestPasswordReset, resetPassword, signIn } from "@/features/auth/actions";
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema, type ForgotPasswordValues, type LoginValues, type RegisterValues, type ResetPasswordValues } from "@/features/auth/schemas";

function Response({ error, message }: { error?: string; message?: string }) {
  if (error) return <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>;
  if (message) return <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{message}</p>;
  return null;
}

export function LoginForm() {
  const [error, setError] = useState<string>();
  const form = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });
  async function onSubmit(values: LoginValues) { setError(undefined); try { const result = await signIn(values); if (result.error) setError(result.error); else if (result.redirectTo) window.location.assign(result.redirectTo); } catch { setError("Unable to sign in. Please try again."); } }
  return <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate><Field label="Email address" error={form.formState.errors.email?.message}><Input type="email" autoComplete="email" {...form.register("email")} /></Field><Field label="Password" error={form.formState.errors.password?.message}><Input type="password" autoComplete="current-password" {...form.register("password")} /></Field><Response error={error} /><Button className="w-full" type="submit" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? "Signing in…" : "Sign in"}</Button><div className="flex justify-between text-sm"><Link className="font-semibold text-emerald-800 hover:underline" href="/forgot-password">Forgot password?</Link><Link className="font-semibold text-emerald-800 hover:underline" href="/register">Create account</Link></div></form>;
}

export function RegisterForm() {
  const [response, setResponse] = useState<{ error?: string; message?: string }>({});
  const form = useForm<RegisterValues>({ resolver: zodResolver(registerSchema), defaultValues: { fullName: "", phoneNumber: "", email: "", password: "" } });
  async function onSubmit(values: RegisterValues) { try { const result = await register(values); if (result.redirectTo) window.location.assign(result.redirectTo); else setResponse(result); } catch { setResponse({ error: "Unable to create the account. Please try again." }); } }
  return <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>{([['fullName', 'Full name', 'text'], ['phoneNumber', 'Contact number', 'tel'], ['email', 'Email address', 'email'], ['password', 'Password', 'password']] as const).map(([name, label, type]) => <Field key={name} label={label} error={form.formState.errors[name]?.message}><Input type={type} autoComplete={name === 'password' ? 'new-password' : undefined} {...form.register(name)} /></Field>)}<Response {...response} /><Button className="w-full" type="submit" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? "Creating account…" : "Create account"}</Button><p className="text-center text-sm text-slate-600">Already have an account? <Link className="font-semibold text-emerald-800 hover:underline" href="/login">Sign in</Link></p></form>;
}

export function ForgotPasswordForm() {
  const [response, setResponse] = useState<{ error?: string; message?: string }>({});
  const form = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });
  async function onSubmit(values: ForgotPasswordValues) { try { setResponse(await requestPasswordReset(values)); } catch { setResponse({ error: "Unable to send the reset link. Please try again." }); } }
  return <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate><Field label="Email address" error={form.formState.errors.email?.message}><Input type="email" autoComplete="email" {...form.register("email")} /></Field><Response {...response} /><Button className="w-full" type="submit" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? "Sending…" : "Send reset link"}</Button><p className="text-center text-sm"><Link className="font-semibold text-emerald-800 hover:underline" href="/login">Back to sign in</Link></p></form>;
}

export function ResetPasswordForm() {
  const [error, setError] = useState<string>();
  const form = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { password: "", confirmPassword: "" } });
  async function onSubmit(values: ResetPasswordValues) { setError(undefined); try { const result = await resetPassword(values); if (result.error) setError(result.error); else if (result.redirectTo) window.location.assign(result.redirectTo); } catch { setError("Unable to update the password. Please try again."); } }
  return <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate><Field label="New password" error={form.formState.errors.password?.message}><Input type="password" autoComplete="new-password" {...form.register("password")} /></Field><Field label="Confirm new password" error={form.formState.errors.confirmPassword?.message}><Input type="password" autoComplete="new-password" {...form.register("confirmPassword")} /></Field><Response error={error} /><Button className="w-full" type="submit" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? "Updating…" : "Update password"}</Button></form>;
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return <div><label className="block text-sm font-semibold text-slate-800">{label}<span className="mt-2 block">{children}</span></label>{error && <p className="mt-1 text-sm text-red-700">{error}</p>}</div>;
}
