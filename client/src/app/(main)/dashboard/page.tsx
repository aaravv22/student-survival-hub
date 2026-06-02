'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { DashboardStats, Note, Product } from '@/types';
import {
  ShoppingBag, FileText, Calendar, BriefcaseBusiness, AlertTriangle,
  ArrowUpRight, Eye, Download
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { formatPrice, formatDate } from '@/lib/utils';
import Link from 'next/link';

const COLORS = ['#7c3aed', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeoutId = window.setTimeout(async () => {
      try {
        const { data: stats } = await api.get<DashboardStats>('/dashboard');
        setData(stats);
      } catch (error) {
        console.error('Dashboard error:', error);
      } finally {
        setLoading(false);
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const platformStatCards = data ? [
    { label: 'Platform active listings', value: data.platformMetrics.activeListings, icon: ShoppingBag, color: 'from-violet-500 to-purple-600' },
    { label: 'Platform notes available', value: data.platformMetrics.notesAvailable, icon: FileText, color: 'from-blue-500 to-cyan-500' },
    { label: 'Platform upcoming events', value: data.platformMetrics.upcomingEvents, icon: Calendar, color: 'from-emerald-500 to-teal-500' },
    { label: 'Platform open internships', value: data.platformMetrics.openInternships, icon: BriefcaseBusiness, color: 'from-amber-500 to-orange-500' },
  ] : [];

  const userStatCards = data ? [
    { label: 'Your listings', value: data.userMetrics.yourListings, icon: ShoppingBag, color: 'from-violet-500 to-purple-600' },
    { label: 'Your notes uploaded', value: data.userMetrics.notesUploaded, icon: FileText, color: 'from-blue-500 to-cyan-500' },
    { label: 'Your events joined', value: data.userMetrics.eventsJoined, icon: Calendar, color: 'from-emerald-500 to-teal-500' },
    { label: 'Your complaints raised', value: data.userMetrics.complaintsRaised, icon: AlertTriangle, color: 'from-rose-500 to-pink-500' },
  ] : [];

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="skeleton h-80 rounded-2xl" />
          <div className="skeleton h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-muted-foreground mt-1">Here&apos;s what&apos;s happening across campus right now.</p>
      </div>

      <div className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Platform overview</h2>
          <p className="text-sm text-muted-foreground">Live campus-wide activity across the hub.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {platformStatCards.map((stat, i) => (
            <div key={i} className="glass-card rounded-2xl p-5 animate-fade-in" style={{ animationDelay: `${i * 0.1}s`, opacity: 0 }}>
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Your activity</h2>
          <p className="text-sm text-muted-foreground">Metrics scoped to your account.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {userStatCards.map((stat, i) => (
          <div key={i} className="glass-card rounded-2xl p-5 animate-fade-in" style={{ animationDelay: `${i * 0.1}s`, opacity: 0 }}>
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
          </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Activity Chart */}
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-1">Monthly Activity</h3>
          <p className="text-sm text-muted-foreground mb-6">Campus listings over the last 6 months</p>
          {data && data.monthlyActivity.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.monthlyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-popover)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="url(#colorGradient)" radius={[6, 6, 0, 0]} />
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#a78bfa" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">
              No activity data yet. Start creating listings!
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-1">Category Breakdown</h3>
          <p className="text-sm text-muted-foreground mb-6">Distribution of active marketplace listings</p>
          {data && data.categoryBreakdown.length > 0 ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie data={data.categoryBreakdown} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={80} strokeWidth={2}>
                    {data.categoryBreakdown.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3 flex-1">
                {data.categoryBreakdown.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-muted-foreground flex-1">{item.category.replace(/_/g, ' ')}</span>
                    <span className="font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">
              No categories yet. List your first item!
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Products */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Recent Listings</h3>
            <Link href="/marketplace" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          {data && data.recentProducts.length > 0 ? (
            <div className="space-y-3">
              {data.recentProducts.map((product: Product) => (
                <div key={product.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary/50 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{product.title}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(product.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{formatPrice(product.price)}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1"><Eye className="w-3 h-3" /> {product.views}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No listings yet</p>
          )}
        </div>

        {/* Recent Notes */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Recent Notes</h3>
            <Link href="/notes" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          {data && data.recentNotes.length > 0 ? (
            <div className="space-y-3">
              {data.recentNotes.map((note: Note) => (
                <div key={note.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary/50 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{note.title}</p>
                    <p className="text-xs text-muted-foreground">{note.subject}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground flex items-center gap-1"><Download className="w-3 h-3" /> {note.downloads}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No notes uploaded yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
