'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import {
  Users, ShoppingBag, FileText, Calendar, Briefcase, AlertTriangle,
  Shield, Trash2
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

type AdminStatsResponse = {
  stats: {
    users: number;
    products: number;
    notes: number;
    events: number;
    internships: number;
    complaints: number;
    pendingComplaints: number;
  };
  monthlyUsers: Array<{ month: string; count: number }>;
};

type AdminUser = {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'STUDENT' | 'ADMIN';
  college?: string;
  isVerified: boolean;
  createdAt: string;
  _count?: {
    products: number;
    notes: number;
    complaints: number;
  };
};

export default function AdminPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStatsResponse | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'complaints'>('overview');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        api.get<AdminStatsResponse>('/admin/stats'),
        api.get<{ users: AdminUser[] }>('/admin/users'),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.users);
    } catch { toast.error('Failed to load admin data'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (!user) return;
    if (user.role !== 'ADMIN') {
      router.push('/dashboard');
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void fetchData();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [router, user]);

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Delete this user? This cannot be undone.')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User deleted');
      setUsers((prev) => prev.filter((currentUser) => currentUser.id !== userId));
    } catch { toast.error('Failed to delete user'); }
  };

  const handleUpdateRole = async (userId: string, role: string) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role });
      toast.success('Role updated');
      setUsers((prev) =>
        prev.map((currentUser) =>
          currentUser.id === userId
            ? { ...currentUser, role: role as AdminUser['role'] }
            : currentUser
        )
      );
    } catch { toast.error('Failed to update role'); }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
        <div className="skeleton h-96 rounded-2xl" />
      </div>
    );
  }

  const adminStats = stats ? [
    { label: 'Total Users', value: stats.stats.users, icon: Users, color: 'from-violet-500 to-purple-600' },
    { label: 'Products', value: stats.stats.products, icon: ShoppingBag, color: 'from-blue-500 to-cyan-500' },
    { label: 'Notes', value: stats.stats.notes, icon: FileText, color: 'from-emerald-500 to-teal-500' },
    { label: 'Events', value: stats.stats.events, icon: Calendar, color: 'from-amber-500 to-orange-500' },
    { label: 'Internships', value: stats.stats.internships, icon: Briefcase, color: 'from-rose-500 to-pink-500' },
    { label: 'Complaints', value: stats.stats.complaints, icon: AlertTriangle, color: 'from-red-500 to-rose-600' },
    { label: 'Pending', value: stats.stats.pendingComplaints, icon: AlertTriangle, color: 'from-yellow-500 to-amber-500' },
  ] : [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <p className="text-sm text-muted-foreground">Manage users, content, and analytics</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {(['overview', 'users', 'complaints'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all capitalize ${activeTab === tab ? 'bg-primary text-primary-foreground' : 'bg-secondary/50 text-muted-foreground hover:bg-secondary'}`}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {adminStats.map((s, i) => (
              <div key={i} className="glass-card rounded-2xl p-5">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center mb-3`}>
                  <s.icon className="w-5 h-5 text-white" />
                </div>
                <div className="text-2xl font-bold">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-lg font-semibold mb-1">User Growth</h3>
            <p className="text-sm text-muted-foreground mb-6">New registrations over the last 6 months</p>
            {stats?.monthlyUsers && (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.monthlyUsers}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--color-popover)', border: '1px solid var(--color-border)', borderRadius: '12px', fontSize: '12px' }} />
                  <Bar dataKey="count" fill="url(#adminGradient)" radius={[6, 6, 0, 0]} />
                  <defs>
                    <linearGradient id="adminGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7c3aed" />
                      <stop offset="100%" stopColor="#a78bfa" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </>
      )}

      {activeTab === 'users' && (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-4 px-6 text-xs font-medium text-muted-foreground uppercase">User</th>
                  <th className="text-left py-4 px-6 text-xs font-medium text-muted-foreground uppercase">Role</th>
                  <th className="text-left py-4 px-6 text-xs font-medium text-muted-foreground uppercase hidden md:table-cell">College</th>
                  <th className="text-left py-4 px-6 text-xs font-medium text-muted-foreground uppercase hidden md:table-cell">Joined</th>
                  <th className="text-left py-4 px-6 text-xs font-medium text-muted-foreground uppercase">Activity</th>
                  <th className="text-right py-4 px-6 text-xs font-medium text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                    <td className="py-3 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-6">
                      <select value={u.role} onChange={e => handleUpdateRole(u.id, e.target.value)}
                        className={`text-xs font-medium px-3 py-1 rounded-lg border-0 ${u.role === 'ADMIN' ? 'bg-violet-500/10 text-violet-500' : 'bg-secondary text-foreground'}`}>
                        <option value="STUDENT">Student</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </td>
                    <td className="py-3 px-6 text-sm text-muted-foreground hidden md:table-cell">{u.college || '-'}</td>
                    <td className="py-3 px-6 text-sm text-muted-foreground hidden md:table-cell">{formatDate(u.createdAt)}</td>
                    <td className="py-3 px-6">
                      <div className="flex gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-500">{u._count?.products || 0} products</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500">{u._count?.notes || 0} notes</span>
                      </div>
                    </td>
                    <td className="py-3 px-6 text-right">
                      <button onClick={() => handleDeleteUser(u.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'complaints' && (
        <div className="text-center py-12">
          <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-1">Complaint Management</h3>
          <p className="text-sm text-muted-foreground">View complaints from the Complaints section in the sidebar</p>
        </div>
      )}
    </div>
  );
}
