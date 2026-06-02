'use client';

import { useCallback, useEffect, useState } from 'react';
import api from '@/lib/api';
import { LostFoundItem } from '@/types';
import { formatRelativeTime } from '@/lib/utils';
import { Search, MapPin, Plus, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

type LostFoundForm = {
  title: string;
  description: string;
  type: 'LOST' | 'FOUND';
  location: string;
  contactInfo: string;
};

export default function LostFoundPage() {
  const [items, setItems] = useState<LostFoundItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<LostFoundForm>({ title: '', description: '', type: 'LOST', location: '', contactInfo: '' });

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter) params.set('type', filter);
      if (search) params.set('search', search);
      const { data } = await api.get(`/lost-found?${params}`);
      setItems(data.items);
    } catch { toast.error('Failed to load items'); }
    finally { setLoading(false); }
  }, [filter, search]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchItems();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchItems]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description) { toast.error('Title and description required'); return; }
    setSubmitting(true);
    try {
      await api.post('/lost-found', form);
      toast.success('Item reported! 📌');
      setShowForm(false);
      setForm({ title: '', description: '', type: 'LOST', location: '', contactInfo: '' });
      fetchItems();
    } catch { toast.error('Failed to report item'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Lost & Found</h1>
          <p className="text-sm text-muted-foreground">Help reunite items with their owners</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-medium hover:opacity-90 transition-all shadow-lg shadow-primary/25 text-sm">
          <Plus className="w-4 h-4" /> Report Item
        </button>
      </div>

      {showForm && (
        <div className="glass-card rounded-2xl p-6 animate-slide-in-up">
          <h3 className="text-lg font-semibold mb-4">Report an Item</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex gap-3">
              {(['LOST', 'FOUND'] as const).map(t => (
                <button key={t} type="button" onClick={() => setForm(p => ({ ...p, type: t }))}
                  className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${form.type === t ? (t === 'LOST' ? 'bg-red-500/10 text-red-500 border-2 border-red-500/30' : 'bg-emerald-500/10 text-emerald-500 border-2 border-emerald-500/30') : 'border-2 border-border hover:bg-secondary'}`}>
                  {t === 'LOST' ? '😔 I Lost Something' : '🎉 I Found Something'}
                </button>
              ))}
            </div>
            <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Item name *" className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 focus:ring-2 focus:ring-primary/50 focus:outline-none text-sm" required />
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Describe the item in detail *" rows={3} className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 focus:ring-2 focus:ring-primary/50 focus:outline-none text-sm resize-none" required />
            <div className="grid sm:grid-cols-2 gap-4">
              <input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="Location (e.g. Library)" className="px-4 py-3 rounded-xl border border-border bg-secondary/50 focus:ring-2 focus:ring-primary/50 focus:outline-none text-sm" />
              <input value={form.contactInfo} onChange={e => setForm(p => ({ ...p, contactInfo: e.target.value }))} placeholder="Contact info" className="px-4 py-3 rounded-xl border border-border bg-secondary/50 focus:ring-2 focus:ring-primary/50 focus:outline-none text-sm" />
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

      <div className="flex gap-3">
        <form onSubmit={e => { e.preventDefault(); fetchItems(); }} className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search items..." className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-secondary/50 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm" />
        </form>
        <div className="flex gap-2">
          {[{ v: '', l: 'All' }, { v: 'LOST', l: 'Lost' }, { v: 'FOUND', l: 'Found' }].map(f => (
            <button key={f.v} onClick={() => setFilter(f.v)} className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${filter === f.v ? 'bg-primary text-primary-foreground' : 'border border-border hover:bg-secondary'}`}>
              {f.l}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-44 rounded-2xl" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-1">No items reported</h3>
          <p className="text-sm text-muted-foreground">Nothing lost or found yet</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item, i) => (
            <div key={item.id} className="glass-card rounded-2xl p-6 animate-fade-in" style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }}>
              <div className="flex items-start justify-between mb-3">
                <span className={`px-3 py-1 rounded-lg text-xs font-bold ${item.type === 'LOST' ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                  {item.type}
                </span>
                <span className={`flex items-center gap-1 text-xs ${item.status === 'OPEN' ? 'text-amber-500' : 'text-emerald-500'}`}>
                  {item.status === 'OPEN' ? <AlertCircle className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                  {item.status}
                </span>
              </div>
              <h3 className="font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{item.description}</p>
              {item.location && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
                  <MapPin className="w-3 h-3" /> {item.location}
                </div>
              )}
              <div className="flex items-center justify-between pt-3 border-t border-border/50 text-xs text-muted-foreground">
                <span>{item.user?.name}</span>
                <span>{formatRelativeTime(item.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
