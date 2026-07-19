import { UserButton } from "@clerk/nextjs";
import { OrgProvider, OrgSwitcher } from "@/components/OrgSwitcher";

export default function AuthedLayout({ children }: { children: React.ReactNode }) {
  return (
    <OrgProvider>
      <div className="min-h-screen bg-slate-50">
        <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
                Scope Playground
              </p>
              <h1 className="text-lg font-bold text-slate-950">Proposal workspace</h1>
            </div>
            <div className="flex items-center gap-4">
              <OrgSwitcher />
              <UserButton />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
      </div>
    </OrgProvider>
  );
}
