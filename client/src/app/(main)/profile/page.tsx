'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { User, Camera, Mail, Phone, Building, GraduationCap, Calendar, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { getInitials, formatDate } from '@/lib/utils';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '', bio: user?.bio || '', phone: user?.phone || '',
    college: user?.college || '', department: user?.department || '', year: String(user?.year || ''),
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', form);
      updateUser(data);
      toast.success('Profile updated! ✨');
      setEditing(false);
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Profile Header */}
      <div className="glass-card rounded-2xl p-8">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-3xl font-bold text-white">
              {user?.avatar ? (
                <Image src={user.avatar} alt={user.name} width={96} height={96} className="w-full h-full rounded-2xl object-cover" />
              ) : (
                getInitials(user?.name || 'U')
              )}
            </div>
            <button className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 transition-all shadow-lg">
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <div className="text-center sm:text-left flex-1">
            <h1 className="text-2xl font-bold">{user?.name}</h1>
            <p className="text-muted-foreground">{user?.email}</p>
            <div className="flex flex-wrap items-center gap-3 mt-2">
              {user?.college && <span className="px-3 py-1 rounded-lg bg-primary/10 text-primary text-xs font-medium">{user.college}</span>}
              {user?.department && <span className="px-3 py-1 rounded-lg bg-blue-500/10 text-blue-500 text-xs font-medium">{user.department}</span>}
              {user?.year && <span className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 text-xs font-medium">Year {user.year}</span>}
            </div>
          </div>
          <button onClick={() => setEditing(!editing)} className="px-5 py-2.5 rounded-xl border border-border hover:bg-secondary text-sm font-medium transition-colors">
            {editing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>
      </div>

      {/* Edit Form */}
      {editing && (
        <div className="glass-card rounded-2xl p-8 animate-slide-in-up">
          <h2 className="text-lg font-semibold mb-6">Edit Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block flex items-center gap-2"><User className="w-4 h-4" /> Name</label>
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Bio</label>
              <textarea value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} rows={3} placeholder="Tell us about yourself..." className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm resize-none focus:ring-2 focus:ring-primary/50 focus:outline-none" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2"><Phone className="w-4 h-4" /> Phone</label>
                <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2"><Building className="w-4 h-4" /> College</label>
                <input value={form.college} onChange={e => setForm(p => ({ ...p, college: e.target.value }))} className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2"><GraduationCap className="w-4 h-4" /> Department</label>
                <input value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))} className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Year</label>
                <select value={form.year} onChange={e => setForm(p => ({ ...p, year: e.target.value }))} className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm">
                  <option value="">Select</option>
                  {[1, 2, 3, 4, 5].map(y => <option key={y} value={y}>Year {y}</option>)}
                </select>
              </div>
            </div>
            <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-xl font-medium hover:opacity-90 disabled:opacity-50 text-sm">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Profile Info */}
      <div className="glass-card rounded-2xl p-8">
        <h2 className="text-lg font-semibold mb-4">Account Information</h2>
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30">
            <Mail className="w-5 h-5 text-muted-foreground" />
            <div><span className="text-xs text-muted-foreground block">Email</span><span className="text-sm font-medium">{user?.email}</span></div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30">
            <Calendar className="w-5 h-5 text-muted-foreground" />
            <div><span className="text-xs text-muted-foreground block">Joined</span><span className="text-sm font-medium">{user?.createdAt ? formatDate(user.createdAt) : 'N/A'}</span></div>
          </div>
          {user?.bio && (
            <div className="p-3 rounded-xl bg-secondary/30">
              <span className="text-xs text-muted-foreground block mb-1">Bio</span>
              <span className="text-sm">{user.bio}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
