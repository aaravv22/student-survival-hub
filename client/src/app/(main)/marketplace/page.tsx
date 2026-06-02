'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { Product, Pagination } from '@/types';
import { formatPrice, formatRelativeTime } from '@/lib/utils';
import {
  Search, Filter, Plus, Heart, Eye, ChevronLeft, ChevronRight,
  ShoppingBag, BookOpen, Monitor, Bike, BedDouble, Sofa, Package, X
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

const categories = [
  { value: '', label: 'All', icon: ShoppingBag },
  { value: 'BOOKS', label: 'Books', icon: BookOpen },
  { value: 'ELECTRONICS', label: 'Electronics', icon: Monitor },
  { value: 'CYCLES', label: 'Cycles', icon: Bike },
  { value: 'HOSTEL_ITEMS', label: 'Hostel', icon: BedDouble },
  { value: 'FURNITURE', label: 'Furniture', icon: Sofa },
  { value: 'OTHER', label: 'Other', icon: Package },
];

const conditions = [
  { value: '', label: 'Any Condition' },
  { value: 'NEW', label: 'New' },
  { value: 'LIKE_NEW', label: 'Like New' },
  { value: 'GOOD', label: 'Good' },
  { value: 'FAIR', label: 'Fair' },
];

export default function MarketplacePage() {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 12, total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('');
  const [sort, setSort] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  const fetchProducts = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '12', sort });
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      if (condition) params.set('condition', condition);
      const { data } = await api.get(`/products?${params}`);
      setProducts(data.products);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [category, condition, search, sort]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchProducts();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchProducts]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleWishlist = async (productId: string) => {
    if (!isAuthenticated) { toast.error('Please login to wishlist'); return; }
    try {
      const { data } = await api.post(`/products/${productId}/wishlist`);
      toast.success(data.wishlisted ? 'Added to wishlist ❤️' : 'Removed from wishlist');
    } catch { toast.error('Failed to update wishlist'); }
  };

  const conditionColors: Record<string, string> = {
    NEW: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    LIKE_NEW: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    GOOD: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    FAIR: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
    POOR: 'bg-red-500/10 text-red-600 dark:text-red-400',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Marketplace</h1>
          <p className="text-sm text-muted-foreground">Browse and sell items within your campus</p>
        </div>
        <Link href="/marketplace/create" className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-medium hover:opacity-90 transition-all shadow-lg shadow-primary/25 text-sm">
          <Plus className="w-4 h-4" /> List Item
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-4">
        <div className="flex gap-3">
          <form onSubmit={handleSearch} className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-secondary/50 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm"
            />
          </form>
          <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 px-4 py-3 rounded-xl border border-border hover:bg-secondary transition-colors text-sm">
            <Filter className="w-4 h-4" /> Filters
          </button>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm hidden sm:block">
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                category === cat.value
                  ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                  : 'bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
            >
              <cat.icon className="w-4 h-4" /> {cat.label}
            </button>
          ))}
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="glass-card rounded-2xl p-4 flex flex-wrap gap-4 animate-fade-in">
            <select value={condition} onChange={(e) => setCondition(e.target.value)} className="px-4 py-2 rounded-xl border border-border bg-secondary/50 text-sm">
              {conditions.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
            {(condition || category) && (
              <button onClick={() => { setCondition(''); setCategory(''); }} className="flex items-center gap-1 text-sm text-destructive hover:underline">
                <X className="w-3 h-3" /> Clear all
              </button>
            )}
          </div>
        )}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden">
              <div className="skeleton h-48" />
              <div className="p-4 space-y-3">
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-3 w-1/2" />
                <div className="skeleton h-6 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <ShoppingBag className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-1">No products found</h3>
          <p className="text-sm text-muted-foreground">Try adjusting your filters or be the first to list!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map((product, i) => (
            <Link
              key={product.id}
              href={`/marketplace/${product.id}`}
              className="glass-card rounded-2xl overflow-hidden group animate-fade-in"
              style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }}
            >
              {/* Image */}
              <div className="relative h-48 bg-secondary overflow-hidden">
                {product.images[0] ? (
                  <Image src={product.images[0]} alt={product.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ShoppingBag className="w-12 h-12 text-muted-foreground/30" />
                  </div>
                )}
                <div className="absolute top-3 left-3">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${conditionColors[product.condition] || ''}`}>
                    {product.condition.replace('_', ' ')}
                  </span>
                </div>
                <button
                  onClick={(e) => { e.preventDefault(); handleWishlist(product.id); }}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 dark:bg-black/50 backdrop-blur-sm flex items-center justify-center hover:scale-110 transition-transform"
                >
                  <Heart className="w-4 h-4" />
                </button>
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-semibold text-sm mb-1 truncate group-hover:text-primary transition-colors">{product.title}</h3>
                <p className="text-xs text-muted-foreground mb-3">{product.category.replace(/_/g, ' ')} • {formatRelativeTime(product.createdAt)}</p>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold gradient-text">{formatPrice(product.price)}</span>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-0.5"><Eye className="w-3 h-3" /> {product.views}</span>
                    <span className="flex items-center gap-0.5"><Heart className="w-3 h-3" /> {product._count?.wishlists || 0}</span>
                  </div>
                </div>
                {product.seller && (
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border/50">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                      {product.seller.name?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-xs text-muted-foreground truncate">{product.seller.name}</span>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => fetchProducts(pagination.page - 1)}
            disabled={pagination.page <= 1}
            className="p-2 rounded-xl border border-border hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => fetchProducts(p)}
              className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                p === pagination.page ? 'bg-primary text-primary-foreground' : 'border border-border hover:bg-secondary'
              }`}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => fetchProducts(pagination.page + 1)}
            disabled={pagination.page >= pagination.pages}
            className="p-2 rounded-xl border border-border hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
