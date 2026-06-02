'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { ArrowLeft, Upload, Loader2, ImagePlus } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

const categories = ['BOOKS', 'ELECTRONICS', 'HOSTEL_ITEMS', 'CYCLES', 'FURNITURE', 'OTHER'];
const conditions = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR'];

export default function CreateProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', price: '', category: 'BOOKS', condition: 'GOOD', location: '', images: [] as string[],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.price) { toast.error('Title and price are required'); return; }
    setLoading(true);
    try {
      await api.post('/products', { ...form, price: parseFloat(form.price) });
      toast.success('Product listed successfully! 🎉');
      router.push('/marketplace');
    } catch { toast.error('Failed to create listing'); }
    finally { setLoading(false); }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <Link href="/marketplace" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Marketplace
      </Link>

      <div className="glass-card rounded-2xl p-8">
        <h1 className="text-2xl font-bold mb-1">List an Item</h1>
        <p className="text-sm text-muted-foreground mb-8">Fill in the details to list your item for sale</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload Placeholder */}
          <div>
            <label className="text-sm font-medium mb-2 block">Photos</label>
            <div className="border-2 border-dashed border-border rounded-2xl p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
              <ImagePlus className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">Click to upload photos or drag & drop</p>
              <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 5MB each</p>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Title *</label>
            <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Engineering Mathematics Textbook" className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm" required />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} placeholder="Describe your item..." rows={4} className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm resize-none" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Price (₹) *</label>
              <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="500" className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm" required />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Location</label>
              <input name="location" value={form.location} onChange={handleChange} placeholder="e.g. Hostel A" className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm">
                {categories.map(c => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Condition</label>
              <select name="condition" value={form.condition} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm">
                {conditions.map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
              </select>
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3.5 rounded-xl font-semibold hover:opacity-90 transition-all shadow-lg shadow-primary/25 disabled:opacity-50">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Upload className="w-4 h-4" /> List Item</>}
          </button>
        </form>
      </div>
    </div>
  );
}
