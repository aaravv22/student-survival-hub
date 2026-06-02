'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  CalendarDays,
  ChevronRight,
  Command,
  FileText,
  Heart,
  MessageSquareText,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { categoryTiles, landingStats, modules, products } from '@/lib/demo-data';
import { ThemeToggle } from '@/components/theme-toggle';

const todayActivity: Array<[string, string, LucideIcon]> = [
  ['Notes approved', '42 new uploads', FileText],
  ['Chats delivered', '1,284 messages', MessageSquareText],
  ['Events joined', '217 seats booked', CalendarDays],
];

const trustCards: Array<[LucideIcon, string, string]> = [
  [ShieldCheck, 'JWT protected routes', 'Access and refresh token flow with role-aware middleware, secure route guards, and admin authorization.'],
  [Users, 'Student and admin roles', 'Students create content and chat; admins moderate users, spam, analytics, and complaints.'],
  [ShoppingBag, 'Built to scale', 'PostgreSQL, Prisma, Express, Socket.io, Cloudinary-ready storage, validation, rate limiting, and clean modules.'],
];

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-border/70 bg-background/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="text-base font-black tracking-tight sm:text-lg">Student Survival Hub</span>
          </Link>
          <div className="hidden items-center gap-8 md:flex">
            <a href="#platform" className="text-sm font-semibold text-muted-foreground transition hover:text-foreground">Platform</a>
            <a href="#marketplace" className="text-sm font-semibold text-muted-foreground transition hover:text-foreground">Marketplace</a>
            <a href="#security" className="text-sm font-semibold text-muted-foreground transition hover:text-foreground">Trust</a>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/login" className="hidden rounded-xl px-4 py-2 text-sm font-bold text-muted-foreground transition hover:bg-secondary hover:text-foreground sm:block">
              Log in
            </Link>
            <Link href="/signup" className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition hover:opacity-90">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      <section className="relative pt-28">
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_0%,var(--color-background)_92%),radial-gradient(circle_at_20%_20%,rgba(14,165,233,.15),transparent_30%),radial-gradient(circle_at_80%_10%,rgba(124,58,237,.16),transparent_28%),radial-gradient(circle_at_50%_60%,rgba(16,185,129,.12),transparent_34%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8 lg:pb-24">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-bold text-primary">
              <BadgeCheck className="h-4 w-4" />
              Campus commerce, operations, and community in one OS
            </div>
            <h1 className="max-w-4xl text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">
              Student Survival Hub
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground sm:text-xl">
              A production-ready platform for students to trade essentials, share notes, recover lost items, join events, find internships, resolve hostel issues, and chat in real time.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-base font-black text-primary-foreground shadow-2xl shadow-primary/25 transition hover:opacity-90">
                Launch your hub <ArrowRight className="h-5 w-5" />
              </Link>
              <Link href="/dashboard" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-card/70 px-6 py-4 text-base font-black shadow-sm backdrop-blur transition hover:bg-secondary">
                View dashboard <ChevronRight className="h-5 w-5" />
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {landingStats.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-border/70 bg-card/70 p-4 shadow-sm backdrop-blur">
                  <div className="text-2xl font-black">{stat.value}</div>
                  <div className="mt-1 text-xs font-semibold text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="rounded-[2rem] border border-border/80 bg-card/75 p-3 shadow-2xl backdrop-blur-xl">
              <div className="rounded-[1.5rem] border border-border/70 bg-background p-4">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-black">Campus command center</div>
                    <div className="text-xs text-muted-foreground">Live operational view</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="rounded-xl border border-border p-2"><Search className="h-4 w-4" /></div>
                    <div className="rounded-xl border border-border p-2"><Bell className="h-4 w-4" /></div>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-4">
                  {categoryTiles.map((tile) => (
                    <div key={tile.label} className="rounded-2xl border border-border bg-card p-3">
                      <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${tile.color} text-white`}>
                        <tile.icon className="h-4 w-4" />
                      </div>
                      <div className="text-sm font-black">{tile.label}</div>
                      <div className="text-xs text-muted-foreground">{tile.count} active</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
                  <div className="rounded-2xl border border-border bg-card p-4">
                    <div className="mb-4 flex items-center justify-between">
                      <div className="font-black">Featured listings</div>
                      <Command className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="space-y-3">
                      {products.slice(0, 3).map((product) => (
                        <div key={product.title} className="flex items-center gap-3 rounded-xl bg-secondary/60 p-2">
                          <Image src={product.image} alt={product.title} width={48} height={48} className="h-12 w-12 rounded-xl object-cover" />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-black">{product.title}</div>
                            <div className="text-xs text-muted-foreground">{product.category} • {product.condition}</div>
                          </div>
                          <div className="text-sm font-black">{product.price}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-border bg-card p-4">
                    <div className="mb-4 font-black">Today</div>
                    {todayActivity.map(([title, text, Icon]) => (
                      <div key={String(title)} className="mb-3 flex items-center gap-3">
                        <div className="rounded-xl bg-primary/10 p-2 text-primary"><Icon className="h-4 w-4" /></div>
                        <div>
                          <div className="text-sm font-bold">{title}</div>
                          <div className="text-xs text-muted-foreground">{text}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="platform" className="border-y border-border/70 bg-secondary/30 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <div className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-primary">Platform</div>
            <h2 className="text-3xl font-black tracking-tight sm:text-5xl">Every campus workflow, polished.</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {modules.map((module) => (
              <div key={module.title} className="rounded-3xl border border-border/70 bg-card/80 p-6 shadow-sm backdrop-blur transition hover:-translate-y-1 hover:shadow-xl">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <module.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-black">{module.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{module.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="marketplace" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-primary">Marketplace</div>
              <h2 className="text-3xl font-black tracking-tight sm:text-5xl">Premium buying and selling.</h2>
            </div>
            <Link href="/marketplace" className="inline-flex items-center gap-2 font-black text-primary">
              Browse all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.slice(0, 3).map((product) => (
              <article key={product.title} className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm">
                <div className="relative aspect-[4/3]">
                  <Image src={product.image} alt={product.title} fill sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover" />
                  <button className="absolute right-3 top-3 rounded-full bg-background/80 p-2 text-rose-500 backdrop-blur" aria-label="Save listing">
                    <Heart className="h-4 w-4" />
                  </button>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-black">{product.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{product.seller} • {product.condition}</p>
                    </div>
                    <div className="font-black">{product.price}</div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="security" className="bg-foreground py-20 text-background dark:bg-card dark:text-foreground">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          {trustCards.map(([Icon, title, body]) => (
            <div key={String(title)} className="rounded-3xl border border-background/15 bg-background/10 p-6 backdrop-blur">
              <Icon className="mb-5 h-7 w-7" />
              <h3 className="text-xl font-black">{title}</h3>
              <p className="mt-3 text-sm leading-6 opacity-75">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <div className="font-bold">Student Survival Hub</div>
          <div>Production-ready campus platform • 2026</div>
        </div>
      </footer>
    </main>
  );
}
