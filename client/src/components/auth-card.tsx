'use client';

import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[1fr_0.9fr]">
      <section className="flex items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="font-black">Student Survival Hub</span>
            </Link>
            <ThemeToggle />
          </div>
          <div className="rounded-3xl border border-border/70 bg-card/90 p-6 shadow-2xl backdrop-blur sm:p-8">
            <h1 className="text-3xl font-black tracking-tight">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{subtitle}</p>
            <div className="mt-8">{children}</div>
            <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>
          </div>
        </div>
      </section>
      <section className="hidden min-h-screen overflow-hidden bg-foreground p-8 text-background dark:bg-card dark:text-foreground lg:block">
        <div className="flex h-full flex-col justify-between rounded-[2rem] border border-background/15 bg-background/10 p-8 backdrop-blur">
          <div>
            <div className="mb-6 inline-flex rounded-full border border-background/20 px-4 py-2 text-sm font-black">Campus OS</div>
            <h2 className="max-w-xl text-5xl font-black tracking-tight">Trade faster. Study smarter. Resolve campus life beautifully.</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {['JWT auth', 'Socket.io chat', 'Prisma + PostgreSQL', 'Cloudinary ready'].map((item) => (
              <div key={item} className="rounded-2xl border border-background/15 bg-background/10 p-4 text-sm font-black">{item}</div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
