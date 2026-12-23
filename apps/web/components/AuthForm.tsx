"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { getTemplateId, templates } from "@repo/trpc/client/templates";
import { Brand, ChaiBuddy } from "~/components/Brand";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Spinner } from "~/components/ui/spinner";
import { useSignIn, useSignUp } from "~/hooks/api/auth";

export function AuthForm({ signup = false }: { signup?: boolean }) {
  const template = getTemplateId(useSearchParams().get("template"));
  const { signInUserWithEmailAndPasswordAsync: login } = useSignIn();
  const { createUserWithEmailAndPasswordAsync: register } = useSignUp();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [show, setShow] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    const fullName = String(data.get("name") ?? "").trim();
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));
    if (signup && !fullName) return setError("Enter your full name.");
    if (signup && data.get("confirm") !== password) return setError("The passwords don’t match.");
    setError("");
    setPending(true);
    try {
      if (signup) await register({ email, password, fullName });
      else await login({ email, password });
      // Start a fresh cache after changing accounts. The landing page may still
      // have a signed-out session cached when the dashboard guard first runs.
      window.location.replace(template ? `/dashboard?create=1&template=${template}` : "/dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      setError(
        /already exists/i.test(message)
          ? "You already have an account with this email. Try logging in."
          : /incorrect|does not exist|invalid authentication/i.test(message)
            ? "Check your email address and password."
            : "We couldn’t connect to your account. Please try again.",
      );
      setPending(false);
    }
  }

  const action = signup ? "Create account" : "Log in";
  return (
    <main className="relative isolate grid min-h-svh place-items-center overflow-hidden px-5 py-8">
      <div className="dot-paper absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse,#000_10%,transparent_83%)]" />
      <div className="w-full max-w-[440px]">
        <div className="flex items-center justify-between px-2">
          <Brand className="text-[23px]" />
          <ChaiBuddy done={pending} className="relative z-10 -mb-5 w-[118px]" />
        </div>
        <div className="rounded-[22px] border-2 border-ink bg-card p-6 shadow-paper sm:p-9">
          <h1 className="font-display text-[34px] leading-tight font-bold tracking-[-.05em]">
            {signup ? "Create an account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm leading-5 text-muted-foreground">
            {template
              ? `${signup ? "Sign up" : "Log in"} to start with the ${templates[template].title} template.`
              : signup
                ? "Build your first form and start collecting answers."
                : "Log in to see your forms and responses."}
          </p>
          <form
            className="mt-6 grid gap-4 text-sm font-medium [&_input]:mt-1.5 [&_input]:h-11"
            onSubmit={submit}
            onChange={() => setError("")}
          >
            {signup && (
              <label>
                Full name
                <Input
                  name="name"
                  placeholder="Your name"
                  autoComplete="name"
                  maxLength={80}
                  required
                />
              </label>
            )}
            <label>
              Email
              <Input
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                maxLength={255}
                required
              />
            </label>
            <div>
              <label htmlFor="password">Password</label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={show ? "text" : "password"}
                  autoComplete={signup ? "new-password" : "current-password"}
                  minLength={signup ? 8 : undefined}
                  required
                  placeholder={signup ? "At least 8 characters" : "Your password"}
                  className="pr-12"
                />
                <button
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground"
                  type="button"
                  onClick={() => setShow(!show)}
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
            {signup && (
              <label>
                Confirm password
                <Input
                  name="confirm"
                  type={show ? "text" : "password"}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  required
                />
              </label>
            )}
            {error && (
              <p role="alert" className="animate-arrive font-normal text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" className="mt-2 h-12 text-[15px]" disabled={pending}>
              {pending ? (
                <>
                  <Spinner />
                  {signup ? "Creating account…" : "Logging in…"}
                </>
              ) : (
                <>
                  {action} <ArrowRight />
                </>
              )}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {signup ? "Already have an account?" : "New to ChaiForms?"}{" "}
            <Link
              className="font-semibold text-ink underline decoration-2 decoration-sun underline-offset-4 hover:decoration-ink"
              href={(signup ? "/login" : "/signup") + (template ? `?template=${template}` : "")}
            >
              {signup ? "Log in" : "Sign up"}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
