"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { signUpSchema } from "@/lib/validations/auth";

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = signUpSchema.safeParse({ fullName, email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: { data: { full_name: parsed.data.fullName } },
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (!data.session) {
      // email confirmation is required by this Supabase project's auth settings
      setCheckEmail(true);
      return;
    }

    router.push(searchParams.get("redirect") || "/onboarding");
    router.refresh();
  }

  if (checkEmail) {
    return (
      <div className="space-y-2 text-center">
        <h1 className="text-xl font-semibold">Check your email</h1>
        <p className="text-sm text-gray-400">
          We sent a confirmation link to {email}. Click it, then come back
          and log in.
        </p>
        <Link
          href={
            searchParams.get("redirect")
              ? `/login?redirect=${encodeURIComponent(searchParams.get("redirect")!)}`
              : "/login"
          }
          className="text-sm text-blue-400 hover:underline"
        >
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-xl font-semibold">Create your account</h1>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <div className="space-y-1">
        <label className="text-sm text-gray-300" htmlFor="fullName">
          Full name
        </label>
        <input
          id="fullName"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
          required
        />
      </div>
      <div className="space-y-1">
        <label className="text-sm text-gray-300" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
          required
        />
      </div>
      <div className="space-y-1">
        <label className="text-sm text-gray-300" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
          required
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded bg-blue-600 py-2 text-sm font-medium disabled:opacity-50"
      >
        {loading ? "Creating account..." : "Sign up"}
      </button>
      <p className="text-sm text-gray-400">
        Already have an account?{" "}
        <Link
          href={
            searchParams.get("redirect")
              ? `/login?redirect=${encodeURIComponent(searchParams.get("redirect")!)}`
              : "/login"
          }
          className="text-blue-400 hover:underline"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
