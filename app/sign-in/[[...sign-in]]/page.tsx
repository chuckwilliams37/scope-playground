import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
            Scope Playground
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">Sign in</h1>
          <p className="mt-2 text-sm text-slate-600">
            Continue to your proposal workspace.
          </p>
        </div>
        {process.env.NEXT_PUBLIC_E2E_AUTH_STUB === "true" ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm" data-testid="auth-stub">
            <p className="text-sm font-medium text-slate-600">E2E auth stub</p>
            <a className="mt-4 inline-flex rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white" href="/">
              Continue to workspace
            </a>
          </div>
        ) : (
          <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" />
        )}
      </div>
    </main>
  );
}
