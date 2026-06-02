'use client';

import { useCallback, useEffect, useState } from 'react';
import api from '@/lib/api';
import { Note, Pagination } from '@/types';
import { formatRelativeTime } from '@/lib/utils';
import { Search, FileText, Download, Upload, Loader2, BookOpen } from 'lucide-react';
import { toast } from 'sonner';

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [, setPagination] = useState<Pagination>({ page: 1, limit: 12, total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('');
  const [semester, setSemester] = useState('');
  const [subjects, setSubjects] = useState<string[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadForm, setUploadForm] = useState({ title: '', description: '', subject: '', semester: '', fileUrl: '', fileName: '' });

  const fetchNotes = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '12' });
      if (search) params.set('search', search);
      if (subject) params.set('subject', subject);
      if (semester) params.set('semester', semester);
      const { data } = await api.get(`/notes?${params}`);
      setNotes(data.notes);
      setPagination(data.pagination);
    } catch { toast.error('Failed to load notes'); }
    finally { setLoading(false); }
  }, [search, semester, subject]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchNotes();
      void api.get<string[]>('/notes/subjects').then(({ data }) => setSubjects(data)).catch(() => {});
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchNotes]);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); fetchNotes(); };

  const handleDownload = async (note: Note) => {
    try {
      await api.post(`/notes/${note.id}/download`);
      if (note.fileUrl) window.open(note.fileUrl, '_blank');
      toast.success('Download started! 📥');
    } catch { toast.error('Download failed'); }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.title || !uploadForm.subject) { toast.error('Title and subject are required'); return; }
    setUploading(true);
    try {
      await api.post('/notes', { ...uploadForm, fileUrl: uploadForm.fileUrl || 'https://example.com/placeholder.pdf', fileName: uploadForm.fileName || 'notes.pdf' });
      toast.success('Notes uploaded! 📝');
      setShowUpload(false);
      setUploadForm({ title: '', description: '', subject: '', semester: '', fileUrl: '', fileName: '' });
      fetchNotes();
    } catch { toast.error('Upload failed'); }
    finally { setUploading(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Notes Sharing</h1>
          <p className="text-sm text-muted-foreground">Upload and download study notes</p>
        </div>
        <button onClick={() => setShowUpload(!showUpload)} className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-medium hover:opacity-90 transition-all shadow-lg shadow-primary/25 text-sm">
          <Upload className="w-4 h-4" /> Upload Notes
        </button>
      </div>

      {/* Upload Form */}
      {showUpload && (
        <div className="glass-card rounded-2xl p-6 animate-slide-in-up">
          <h3 className="text-lg font-semibold mb-4">Upload New Notes</h3>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <input value={uploadForm.title} onChange={e => setUploadForm(p => ({ ...p, title: e.target.value }))} placeholder="Title *" className="px-4 py-3 rounded-xl border border-border bg-secondary/50 focus:ring-2 focus:ring-primary/50 focus:outline-none text-sm" required />
              <input value={uploadForm.subject} onChange={e => setUploadForm(p => ({ ...p, subject: e.target.value }))} placeholder="Subject *" className="px-4 py-3 rounded-xl border border-border bg-secondary/50 focus:ring-2 focus:ring-primary/50 focus:outline-none text-sm" required />
            </div>
            <textarea value={uploadForm.description} onChange={e => setUploadForm(p => ({ ...p, description: e.target.value }))} placeholder="Description (optional)" rows={2} className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 focus:ring-2 focus:ring-primary/50 focus:outline-none text-sm resize-none" />
            <div className="grid sm:grid-cols-2 gap-4">
              <select value={uploadForm.semester} onChange={e => setUploadForm(p => ({ ...p, semester: e.target.value }))} className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm">
                <option value="">Semester</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
              <div className="border-2 border-dashed border-border rounded-xl p-3 text-center text-sm text-muted-foreground hover:border-primary/50 cursor-pointer transition-colors">
                <FileText className="w-5 h-5 mx-auto mb-1" /> Click to upload file
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={uploading} className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-medium hover:opacity-90 text-sm disabled:opacity-50">
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload
              </button>
              <button type="button" onClick={() => setShowUpload(false)} className="px-6 py-2.5 rounded-xl border border-border hover:bg-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search notes..." className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-secondary/50 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm" />
        </form>
        <select value={subject} onChange={e => setSubject(e.target.value)} className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm">
          <option value="">All Subjects</option>
          {subjects.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={semester} onChange={e => setSemester(e.target.value)} className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm">
          <option value="">All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={String(s)}>Semester {s}</option>)}
        </select>
      </div>

      {/* Notes Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-48 rounded-2xl" />)}
        </div>
      ) : notes.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-1">No notes found</h3>
          <p className="text-sm text-muted-foreground">Be the first to upload study notes!</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {notes.map((note, i) => (
            <div key={note.id} className="glass-card rounded-2xl p-6 animate-fade-in" style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-500" />
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-xs font-medium">
                  {note.subject}
                </span>
              </div>
              <h3 className="font-semibold mb-1 line-clamp-2">{note.title}</h3>
              {note.description && <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{note.description}</p>}
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                <span>{note.uploader?.name}</span>
                <span>{formatRelativeTime(note.createdAt)}</span>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-border/50">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Download className="w-3 h-3" /> {note.downloads} downloads
                </span>
                <button onClick={() => handleDownload(note)} className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                  <Download className="w-4 h-4" /> Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
