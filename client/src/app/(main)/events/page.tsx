'use client';

import { useCallback, useEffect, useState } from 'react';
import api from '@/lib/api';
import { Event } from '@/types';
import { formatDate } from '@/lib/utils';
import { Calendar, MapPin, Users, Plus, Clock, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const categories = [
  { value: '', label: 'All Events' },
  { value: 'COLLEGE', label: 'College' },
  { value: 'CLUB', label: 'Club' },
  { value: 'WORKSHOP', label: 'Workshop' },
  { value: 'COMPETITION', label: 'Competition' },
];

const categoryColors: Record<string, string> = {
  COLLEGE: 'from-violet-500 to-purple-600',
  CLUB: 'from-blue-500 to-cyan-500',
  WORKSHOP: 'from-emerald-500 to-teal-500',
  COMPETITION: 'from-amber-500 to-orange-500',
  OTHER: 'from-rose-500 to-pink-500',
};

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', date: '', location: '', category: 'COLLEGE', maxAttendees: '' });

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ upcoming: 'true' });
      if (category) params.set('category', category);
      const { data } = await api.get(`/events?${params}`);
      setEvents(data.events);
    } catch { toast.error('Failed to load events'); }
    finally { setLoading(false); }
  }, [category]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchEvents();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchEvents]);

  const handleAttend = async (eventId: string) => {
    try {
      const { data } = await api.post(`/events/${eventId}/attend`);
      toast.success(data.attending ? 'Joined event! 🎉' : 'Left event');
      fetchEvents();
    } catch { toast.error('Failed to update attendance'); }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/events', form);
      toast.success('Event created! 🎉');
      setShowForm(false);
      setForm({ title: '', description: '', date: '', location: '', category: 'COLLEGE', maxAttendees: '' });
      fetchEvents();
    } catch { toast.error('Failed to create event'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Campus Events</h1>
          <p className="text-sm text-muted-foreground">Discover what&apos;s happening on campus</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-medium hover:opacity-90 transition-all shadow-lg shadow-primary/25 text-sm">
          <Plus className="w-4 h-4" /> Create Event
        </button>
      </div>

      {showForm && (
        <div className="glass-card rounded-2xl p-6 animate-slide-in-up">
          <h3 className="text-lg font-semibold mb-4">Create New Event</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Event title *" className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 focus:ring-2 focus:ring-primary/50 focus:outline-none text-sm" required />
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Event description *" rows={3} className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 focus:ring-2 focus:ring-primary/50 focus:outline-none text-sm resize-none" required />
            <div className="grid sm:grid-cols-3 gap-4">
              <input type="datetime-local" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm" required />
              <input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="Location *" className="px-4 py-3 rounded-xl border border-border bg-secondary/50 focus:ring-2 focus:ring-primary/50 focus:outline-none text-sm" required />
              <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm">
                {categories.slice(1).map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={submitting} className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-medium text-sm disabled:opacity-50">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Create
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 rounded-xl border border-border hover:bg-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map(c => (
          <button key={c.value} onClick={() => setCategory(c.value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${category === c.value ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' : 'bg-secondary/50 text-muted-foreground hover:bg-secondary'}`}>
            {c.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-56 rounded-2xl" />)}
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-20">
          <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-1">No upcoming events</h3>
          <p className="text-sm text-muted-foreground">Create the first event on campus!</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((event, i) => (
            <div key={event.id} className="glass-card rounded-2xl overflow-hidden group animate-fade-in" style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }}>
              <div className={`h-3 bg-gradient-to-r ${categoryColors[event.category] || categoryColors.OTHER}`} />
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <span className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-xs font-medium">{event.category}</span>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">{new Date(event.date).getDate()}</div>
                    <div className="text-xs text-muted-foreground">{new Date(event.date).toLocaleString('default', { month: 'short' })}</div>
                  </div>
                </div>
                <h3 className="font-semibold text-lg mb-2 line-clamp-1">{event.title}</h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{event.description}</p>
                <div className="space-y-2 mb-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2"><Clock className="w-3 h-3" /> {formatDate(event.date)}</div>
                  <div className="flex items-center gap-2"><MapPin className="w-3 h-3" /> {event.location}</div>
                  <div className="flex items-center gap-2"><Users className="w-3 h-3" /> {event._count?.attendees || 0} attending</div>
                </div>
                <button onClick={() => handleAttend(event.id)} className="w-full py-2.5 rounded-xl bg-primary/10 text-primary text-sm font-medium hover:bg-primary hover:text-primary-foreground transition-all">
                  Join Event
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
