'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, Command, LogOut, Menu, Plus, Search, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { navItems } from '@/lib/demo-data';
import { useAuth } from '@/context/AuthContext';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out securely');
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-border/70 bg-sidebar/80 p-4 backdrop-blur-xl lg:block">
        <Sidebar pathname={pathname} onLogout={handleLogout} />
      </div>

      <div className={cn('fixed inset-0 z-50 bg-background/70 backdrop-blur lg:hidden', open ? 'block' : 'hidden')}>
        <div className="h-full w-[min(88vw,320px)] border-r border-border bg-sidebar p-4 shadow-2xl">
          <div className="mb-4 flex items-center justify-between">
            <Brand />
            <button className="rounded-xl border border-border p-2" onClick={() => setOpen(false)} aria-label="Close menu">
              <X className="h-4 w-4" />
            </button>
          </div>
          <Sidebar pathname={pathname} onLogout={handleLogout} compact />
        </div>
      </div>

      <main className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/75 backdrop-blur-xl">
          <div className="flex min-h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button className="rounded-xl border border-border p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden flex-1 items-center gap-3 rounded-2xl border border-border/70 bg-card/70 px-4 py-2.5 shadow-sm md:flex">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                placeholder="Search listings, notes, events, complaints..."
              />
              <div className="flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-xs text-muted-foreground">
                <Command className="h-3 w-3" /> K
              </div>
            </div>
            <button
              className="hidden items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:opacity-90 sm:inline-flex"
              onClick={() => toast.success('Quick create opened')}
            >
              <Plus className="h-4 w-4" /> Create
            </button>
            <button className="relative rounded-xl border border-border/70 bg-card/70 p-2.5 text-muted-foreground shadow-sm transition hover:text-foreground" aria-label="Notifications">
              <Bell className="h-4 w-4" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
            </button>
            <ThemeToggle />
            <div className="hidden min-w-0 items-center gap-3 sm:flex">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-primary to-teal-400 p-[2px]">
                <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-card text-sm font-bold">
                  {(user?.name || 'A').slice(0, 1)}
                </div>
              </div>
            </div>
          </div>
        </header>
        <div className="px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}

function Brand() {
  return (
    <Link href="/dashboard" className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
        <Sparkles className="h-5 w-5" />
      </div>
      <div>
        <div className="text-sm font-black leading-none tracking-tight">Student Survival</div>
        <div className="text-xs font-medium text-muted-foreground">Hub OS</div>
      </div>
    </Link>
  );
}

function Sidebar({ pathname, onLogout, compact = false }: { pathname: string; onLogout: () => void; compact?: boolean }) {
  return (
    <div className="flex h-full flex-col">
      {!compact && (
        <div className="mb-8">
          <Brand />
        </div>
      )}
      <nav className="space-y-1">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition',
                active && 'bg-primary text-primary-foreground shadow-lg shadow-primary/20',
                !active && 'hover:bg-secondary hover:text-foreground',
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto rounded-3xl border border-border/70 bg-card/70 p-4 shadow-sm">
        <div className="mb-3 text-sm font-bold">Campus trust score</div>
        <div className="h-2 rounded-full bg-secondary">
          <div className="h-full w-[86%] rounded-full bg-gradient-to-r from-primary to-teal-400" />
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>Verified profile</span>
          <span>86%</span>
        </div>
      </div>
      <button
        onClick={onLogout}
        className="mt-3 flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition hover:bg-secondary hover:text-foreground"
      >
        <LogOut className="h-4 w-4" />
        Sign out
      </button>
    </div>
  );
}
