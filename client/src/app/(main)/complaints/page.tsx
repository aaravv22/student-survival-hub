'use client';

import { useCallback, useEffect, useState } from 'react';
import api from '@/lib/api';
import { Complaint } from '@/types';
import { formatRelativeTime } from '@/lib/utils';
import { AlertTriangle, Plus, Clock, CheckCircle, XCircle, Loader2, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

const categories = ['MAINTENANCE', 'CLEANLINESS', 'NOISE', 'FOOD', 'WIFI', 'WATER', 'ELECTRICITY', 'OTHER'];
const statusColors: Record<string, string> = {
  PENDING: 'bg-amber-500/10 text-amber-500',
  IN_PROGRESS: 'bg-blue-500/10 text-blue-500',
  RESOLVED: 'bg-emerald-500/10 text-emerald-500',
  REJECTED: 'bg-red-500/10 text-red-500',
};
const statusIcons: Record<string, React.ElementType> = {
  PENDING: Clock, IN_PROGRESS: Loader2, RESOLVED: CheckCircle, REJECTED: XCircle,
};

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', category: 'MAINTENANCE', roomNumber: '', hostelBlock: '' });

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      const { data } = await api.get(`/complaints?${params}`);
      setComplaints(data.complaints);
    } catch { toast.error('Failed to load complaints'); }
    finally { setLoading(false); }
  }, [statusFilter]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchComplaints();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchComplaints]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/complaints', form);
      toast.success('Complaint submitted! 📋');
      setShowForm(false);
      setForm({ title: '', description: '', category: 'MAINTENANCE', roomNumber: '', hostelBlock: '' });
      fetchComplaints();
    } catch { toast.error('Failed to submit complaint'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Hostel Complaints</h1>
          <p className="text-sm text-muted-foreground">Submit and track complaints</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-medium hover:opacity-90 transition-all shadow-lg shadow-primary/25 text-sm">
          <Plus className="w-4 h-4" /> New Complaint
        </button>
      </div>

      {showForm && (
        <div className="glass-card rounded-2xl p-6 animate-slide-in-up">
          <h3 className="text-lg font-semibold mb-4">Submit Complaint</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Subject *" className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" required />
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Describe the issue in detail *" rows={4} className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm resize-none focus:ring-2 focus:ring-primary/50 focus:outline-none" required />
            <div className="grid sm:grid-cols-3 gap-4">
              <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input value={form.hostelBlock} onChange={e => setForm(p => ({ ...p, hostelBlock: e.target.value }))} placeholder="Hostel Block" className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" />
              <input value={form.roomNumber} onChange={e => setForm(p => ({ ...p, roomNumber: e.target.value }))} placeholder="Room Number" className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={submitting} className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-medium text-sm disabled:opacity-50">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Submit
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 rounded-xl border border-border hover:bg-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {[{ v: '', l: 'All' }, { v: 'PENDING', l: 'Pending' }, { v: 'IN_PROGRESS', l: 'In Progress' }, { v: 'RESOLVED', l: 'Resolved' }].map(s => (
          <button key={s.v} onClick={() => setStatusFilter(s.v)} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${statusFilter === s.v ? 'bg-primary text-primary-foreground' : 'bg-secondary/50 text-muted-foreground hover:bg-secondary'}`}>
            {s.l}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
        </div>
      ) : complaints.length === 0 ? (
        <div className="text-center py-20">
          <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-1">No complaints</h3>
          <p className="text-sm text-muted-foreground">Nothing to show here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {complaints.map((c, i) => {
            const StatusIcon = statusIcons[c.status] || Clock;
            return (
              <div key={c.id} className="glass-card rounded-2xl p-6 animate-fade-in" style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-amber-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{c.title}</h3>
                      <span className="text-xs text-muted-foreground">{c.category} • {formatRelativeTime(c.createdAt)}</span>
                    </div>
                  </div>
                  <span className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium ${statusColors[c.status]}`}>
                    <StatusIcon className="w-3 h-3" /> {c.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{c.description}</p>
                {c.adminResponse && (
                  <div className="bg-primary/5 rounded-xl p-4 flex gap-3">
                    <MessageSquare className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-primary mb-1">Admin Response</p>
                      <p className="text-sm">{c.adminResponse}</p>
                    </div>
                  </div>
                )}
                {/* Status Timeline */}
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border/50">
                  {['PENDING', 'IN_PROGRESS', 'RESOLVED'].map((step, idx) => {
                    const steps = ['PENDING', 'IN_PROGRESS', 'RESOLVED'];
                    const currentIdx = steps.indexOf(c.status);
                    const isComplete = idx <= currentIdx;
                    return (
                      <div key={step} className="flex items-center gap-2 flex-1">
                        <div className={`w-3 h-3 rounded-full ${isComplete ? 'bg-primary' : 'bg-border'}`} />
                        <span className={`text-[10px] ${isComplete ? 'text-primary font-medium' : 'text-muted-foreground'}`}>{step.replace('_', ' ')}</span>
                        {idx < 2 && <div className={`flex-1 h-px ${isComplete && idx < currentIdx ? 'bg-primary' : 'bg-border'}`} />}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
