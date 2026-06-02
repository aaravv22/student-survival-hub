'use client';

import { useCallback, useEffect, useState } from 'react';
import api from '@/lib/api';
import { Internship } from '@/types';
import { formatDate } from '@/lib/utils';
import { Briefcase, MapPin, Clock, ExternalLink, Plus, Search, Loader2, DollarSign, Building } from 'lucide-react';
import { toast } from 'sonner';

export default function InternshipsPage() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ title: '', company: '', description: '', location: '', type: 'remote', stipend: '', duration: '', applyLink: '', deadline: '' });

  const fetchInternships = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      const { data } = await api.get(`/internships?${params}`);
      setInternships(data.internships);
    } catch { toast.error('Failed to load internships'); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchInternships();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchInternships]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/internships', form);
      toast.success('Internship posted! 💼');
      setShowForm(false);
      fetchInternships();
    } catch { toast.error('Failed to post internship'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Internship Corner</h1>
          <p className="text-sm text-muted-foreground">Discover and share opportunities</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-medium hover:opacity-90 transition-all shadow-lg shadow-primary/25 text-sm">
          <Plus className="w-4 h-4" /> Post Opportunity
        </button>
      </div>

      {showForm && (
        <div className="glass-card rounded-2xl p-6 animate-slide-in-up">
          <h3 className="text-lg font-semibold mb-4">Post Internship / Opportunity</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Job Title *" className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" required />
              <input value={form.company} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} placeholder="Company *" className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" required />
            </div>
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Description *" rows={3} className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm resize-none focus:ring-2 focus:ring-primary/50 focus:outline-none" required />
            <div className="grid sm:grid-cols-3 gap-4">
              <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm">
                <option value="remote">Remote</option>
                <option value="onsite">On-site</option>
                <option value="hybrid">Hybrid</option>
              </select>
              <input value={form.stipend} onChange={e => setForm(p => ({ ...p, stipend: e.target.value }))} placeholder="Stipend (e.g. ₹15k/month)" className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" />
              <input value={form.duration} onChange={e => setForm(p => ({ ...p, duration: e.target.value }))} placeholder="Duration (e.g. 3 months)" className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <input value={form.applyLink} onChange={e => setForm(p => ({ ...p, applyLink: e.target.value }))} placeholder="Application Link *" className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" required />
              <input type="date" value={form.deadline} onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))} className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm" />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={submitting} className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-medium text-sm disabled:opacity-50">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Post
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 rounded-xl border border-border hover:bg-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <form onSubmit={e => { e.preventDefault(); fetchInternships(); }} className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search internships..." className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-secondary/50 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm" />
      </form>

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
        </div>
      ) : internships.length === 0 ? (
        <div className="text-center py-20">
          <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-1">No internships posted</h3>
          <p className="text-sm text-muted-foreground">Be the first to share an opportunity!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {internships.map((intern, i) => (
            <div key={intern.id} className="glass-card rounded-2xl p-6 animate-fade-in" style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }}>
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                  {intern.company?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-lg">{intern.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                        <Building className="w-3.5 h-3.5" /> {intern.company}
                        {intern.location && <><span>•</span><MapPin className="w-3.5 h-3.5" /> {intern.location}</>}
                      </div>
                    </div>
                    <a href={intern.applyLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-medium hover:opacity-90 transition-all whitespace-nowrap">
                      Apply <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{intern.description}</p>
                  <div className="flex flex-wrap gap-3 mt-4">
                    {intern.type && <span className="px-3 py-1 rounded-lg bg-blue-500/10 text-blue-500 text-xs font-medium">{intern.type}</span>}
                    {intern.stipend && <span className="flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 text-xs font-medium"><DollarSign className="w-3 h-3" /> {intern.stipend}</span>}
                    {intern.duration && <span className="flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-500/10 text-amber-500 text-xs font-medium"><Clock className="w-3 h-3" /> {intern.duration}</span>}
                    {intern.deadline && <span className="flex items-center gap-1 px-3 py-1 rounded-lg bg-red-500/10 text-red-500 text-xs font-medium">Deadline: {formatDate(intern.deadline)}</span>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
