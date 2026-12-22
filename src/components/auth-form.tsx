"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, getSession } from "next-auth/react";
import { safeCallbackUrl } from "@/lib/safe-redirect";
import { Eye, EyeOff, Mail, LockKeyhole, LogIn } from "lucide-react";

export function AuthForm({ register }: { register: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [visible, setVisible] = useState(false);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setMessage("");

    const formData = new FormData(e.currentTarget);

    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");
    const submittedPassword = String(formData.get("password") ?? "");

    try {
      if (register) {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            password: submittedPassword,
          }),
        });

        const result = await response.json();

        if (!response.ok) {
          setMessage(result.message || "Registration failed.");
          return;
        }

        router.push("/login?registered=true");
        router.refresh();
        return;
      }

      const result = await signIn("credentials", {
        email,
        password: submittedPassword,
        redirect: false,
      });

      if (!result || result.error) {
        setMessage("Invalid email or password.");
        return;
      }

      const session = await getSession();

      if (!session?.user) {
        setMessage("Unable to establish your session. Please try again.");
        return;
      }

      const destination = safeCallbackUrl(
        searchParams.get("callbackUrl"),
        session.user.role === "ADMIN"
          ? "/admin"
          : session.user.role === "VENDOR"
            ? "/vendor/dashboard"
            : "/account",
      );

      router.replace(destination);
      router.refresh();
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={register ? undefined : "login-form"}>
      {register && (
        <label>
          Full name
          <input
            required
            name="name"
            minLength={2}
            maxLength={80}
            placeholder="Your name"
            autoComplete="name"
          />
        </label>
      )}

      <label>
        University email
        <span className="auth-email-input">
          {!register && <Mail size={20} aria-hidden="true" />}
        <input
          type="email"
          required
          name="email"
          maxLength={255}
          placeholder="you@university.edu"
          autoComplete="email"
        />
        </span>
      </label>

      <label>
        Password
        <span className="auth-input">
          {!register && <LockKeyhole size={20} className="auth-leading-icon" aria-hidden="true" />}
          <input
            type={visible ? "text" : "password"}
            required
            minLength={8}
            maxLength={128}
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={register ? "At least 8 characters" : "Enter your password"}
            autoComplete={register ? "new-password" : "current-password"}
          />

          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </span>
      </label>

      {!register && <div className="login-help"><Link href="/help">Sign-in help</Link></div>}

      {register && password && (
        <p aria-live="polite">
          Password strength:{" "}
          {password.length >= 12
            ? "Strong"
            : password.length >= 8
              ? "Fair"
              : "Too short"}
        </p>
      )}

      {message && (
        <p role="alert" style={{ marginTop: 12 }}>
          {message}
        </p>
      )}

      <button className="button" disabled={loading}>
        {!register && <LogIn size={20} aria-hidden="true" />}
        {loading
          ? "Please wait..."
          : register
            ? "Create account"
            : "Log in"}
      </button>

      <p className={register ? undefined : "login-footer"} style={{ marginTop: 15 }}>
        {register ? "Already a member? " : "New to CampusMart? "}
        <Link href={register ? "/login" : "/register"}>
          {register ? "Log in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}