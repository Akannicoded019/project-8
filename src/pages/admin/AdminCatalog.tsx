import { useEffect, useState, useCallback } from 'react';
import { Plus, Edit2, Trash2, X, Search, Package } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatNaira, slugify } from '../../lib/format';
import type { Product, Category, Brand } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const emptyForm = {
  name: '', slug: '', description: '', category_id: '', brand_id: '',
  price: '', compare_at_price: '', stock: '', sku: '',
  sizes: '', colors: '', images: '', status: 'active',
  featured: false, best_seller: false, new_arrival: false, on_sale: false,
};

export default function AdminCatalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('products').select('*, category:categories(*), brand:brands(*)').order('created_at', { ascending: false });
    if (search) {
      query = query.ilike('name', `%${search}%`);
    }
    const { data } = await query;
    setProducts((data as Product[]) ?? []);
    setLoading(false);
  }, [search]);

  useEffect(() => {
    supabase.from('categories').select('*').order('name').then(({ data }) => setCategories((data as Category[]) ?? []));
    supabase.from('brands').select('*').order('name').then(({ data }) => setBrands((data as Brand[]) ?? []));
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const resetForm = () => { setForm(emptyForm); setEditingId(null); setShowForm(false); setError(''); };

  const handleEdit = (product: Product) => {
    setForm({
      name: product.name, slug: product.slug, description: product.description ?? '',
      category_id: product.category_id ?? '', brand_id: product.brand_id ?? '',
      price: String(product.price), compare_at_price: product.compare_at_price ? String(product.compare_at_price) : '',
      stock: String(product.stock), sku: product.sku ?? '',
      sizes: product.sizes.join(', '), colors: product.colors.join(', '),
      images: product.images.join(', '), status: product.status ?? 'active',
      featured: product.featured, best_seller: product.best_seller,
      new_arrival: product.new_arrival, on_sale: product.on_sale,
    });
    setEditingId(product.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const payload = {
      name: form.name,
      slug: form.slug || slugify(form.name),
      description: form.description || null,
      category_id: form.category_id || null,
      brand_id: form.brand_id || null,
      price: Number(form.price),
      compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null,
      stock: Number(form.stock) || 0,
      sku: form.sku || null,
      sizes: form.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      colors: form.colors.split(',').map((s) => s.trim()).filter(Boolean),
      images: form.images.split(',').map((s) => s.trim()).filter(Boolean),
      status: form.status,
      featured: form.featured, best_seller: form.best_seller,
      new_arrival: form.new_arrival, on_sale: form.on_sale,
    };
    if (payload.images.length === 0) {
      payload.images = ['https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=800'];
    }

    if (editingId) {
      const { error } = await supabase.from('products').update(payload).eq('id', editingId);
      if (error) { setError(error.message); setSaving(false); return; }
    } else {
      const { error } = await supabase.from('products').insert(payload);
      if (error) { setError(error.message); setSaving(false); return; }
    }
    resetForm();
    fetchProducts();
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    await supabase.from('products').delete().eq('id', id);
    fetchProducts();
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5 sm:mb-8 gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-900">Product Catalog</h1>
          <p className="text-ink-500 mt-0.5 text-sm sm:text-base">{products.length} products</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="btn-primary self-start sm:self-auto">
          <Plus size={18} className="mr-2" /> Add Product
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-ink-900 text-sm sm:text-base">{editingId ? 'Edit Product' : 'New Product'}</h2>
            <button type="button" onClick={resetForm}><X size={20} className="text-ink-400" /></button>
          </div>
          {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</div>}
          <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
            <div><label className="block text-sm font-medium text-ink-700 mb-1">Name</label><input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" /></div>
            <div><label className="block text-sm font-medium text-ink-700 mb-1">Slug (optional)</label><input type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="input-field" /></div>
            <div className="sm:col-span-2"><label className="block text-sm font-medium text-ink-700 mb-1">Description</label><textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" /></div>
            <div><label className="block text-sm font-medium text-ink-700 mb-1">Category</label>
              <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="input-field"><option value="">None</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </div>
            <div><label className="block text-sm font-medium text-ink-700 mb-1">Brand</label>
              <select value={form.brand_id} onChange={(e) => setForm({ ...form, brand_id: e.target.value })} className="input-field"><option value="">None</option>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
            </div>
            <div><label className="block text-sm font-medium text-ink-700 mb-1">Price (NGN)</label><input type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" /></div>
            <div><label className="block text-sm font-medium text-ink-700 mb-1">Compare-at Price (NGN)</label><input type="number" value={form.compare_at_price} onChange={(e) => setForm({ ...form, compare_at_price: e.target.value })} className="input-field" /></div>
            <div><label className="block text-sm font-medium text-ink-700 mb-1">Stock</label><input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field" /></div>
            <div><label className="block text-sm font-medium text-ink-700 mb-1">SKU</label><input type="text" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="input-field" /></div>
            <div><label className="block text-sm font-medium text-ink-700 mb-1">Sizes (comma-separated)</label><input type="text" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} className="input-field" placeholder="S, M, L, XL" /></div>
            <div><label className="block text-sm font-medium text-ink-700 mb-1">Colors (comma-separated)</label><input type="text" value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} className="input-field" placeholder="Black, White, Navy" /></div>
            <div className="sm:col-span-2"><label className="block text-sm font-medium text-ink-700 mb-1">Image URLs (comma-separated)</label><input type="text" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} className="input-field" placeholder="https://..." /></div>
            <div><label className="block text-sm font-medium text-ink-700 mb-1">Status</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field"><option value="active">Active</option><option value="draft">Draft</option><option value="archived">Archived</option></select></div>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-5">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.best_seller} onChange={(e) => setForm({ ...form, best_seller: e.target.checked })} /> Best Seller</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.new_arrival} onChange={(e) => setForm({ ...form, new_arrival: e.target.checked })} /> New Arrival</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.on_sale} onChange={(e) => setForm({ ...form, on_sale: e.target.checked })} /> On Sale</label>
            </div>
          </div>
          <div className="flex gap-3 mt-5 sm:mt-6">
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}</button>
            <button type="button" onClick={resetForm} className="btn-ghost">Cancel</button>
          </div>
        </form>
      )}

      <div className="mb-4 relative max-w-full sm:max-w-sm">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="input-field pl-10" />
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : products.length === 0 ? (
        <EmptyState icon={Package} title="No products" message="Add your first product to get started." />
      ) : (
        <>
          {/* Desktop table */}
          <div className="card overflow-hidden hidden md:block">
            <table className="w-full text-sm">
              <thead className="bg-ink-50 text-ink-600 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-ink-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={product.images[0] ?? ''} alt={product.name} className="w-10 h-12 object-cover rounded flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="font-medium text-ink-900 truncate">{product.name}</p>
                          <p className="text-xs text-ink-400">{product.brand?.name ?? 'No brand'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-500">{product.category?.name ?? '—'}</td>
                    <td className="px-4 py-3 font-medium">{formatNaira(product.price)}</td>
                    <td className="px-4 py-3"><span className={product.stock <= 5 ? 'text-red-600 font-medium' : ''}>{product.stock}</span></td>
                    <td className="px-4 py-3"><span className={`badge ${product.status === 'active' ? 'badge-green' : 'badge-ink'}`}>{product.status}</span></td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => handleEdit(product)} className="p-2 hover:bg-ink-100 rounded-lg"><Edit2 size={16} className="text-ink-500" /></button>
                        <button onClick={() => handleDelete(product.id)} className="p-2 hover:bg-red-50 rounded-lg"><Trash2 size={16} className="text-red-500" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {products.map((product) => (
              <div key={product.id} className="card p-3">
                <div className="flex gap-3">
                  <img src={product.images[0] ?? ''} alt={product.name} className="w-16 h-20 object-cover rounded flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-ink-900 truncate">{product.name}</p>
                    <p className="text-xs text-ink-400">{product.category?.name ?? '—'} | {product.brand?.name ?? 'No brand'}</p>
                    <p className="font-medium text-ink-900 mt-1">{formatNaira(product.price)}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`badge ${product.status === 'active' ? 'badge-green' : 'badge-ink'}`}>{product.status}</span>
                      <span className={`text-xs ${product.stock <= 5 ? 'text-red-600 font-medium' : 'text-ink-500'}`}>{product.stock} in stock</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 flex-shrink-0">
                    <button onClick={() => handleEdit(product)} className="p-2 hover:bg-ink-100 rounded-lg"><Edit2 size={16} className="text-ink-500" /></button>
                    <button onClick={() => handleDelete(product.id)} className="p-2 hover:bg-red-50 rounded-lg"><Trash2 size={16} className="text-red-500" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
