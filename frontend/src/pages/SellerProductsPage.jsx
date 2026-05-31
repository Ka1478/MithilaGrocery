// src/pages/SellerProductsPage.jsx
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Save, Package } from 'lucide-react';
import { getSellerProducts, createSellerProduct, updateSellerProduct, deleteSellerProduct } from '../api/seller';
import toast from 'react-hot-toast';
import ImageUploader from '../components/ImageUploader';

const CATEGORIES = ['Fruits','Vegetables','Dairy','Snacks','Beverages','Bakery','Household','Personal Care'];

const SUBCATEGORY_MAP = {
  'Fruits':        ['Fresh Fruits', 'Organic Produce'],
  'Vegetables':    ['Fresh Vegetables', 'Herbs & Seasonings', 'Organic Produce'],
  'Dairy':         ['Milk', 'Curd', 'Cheese', 'Butter'],
  'Bakery':        ['Bread', 'Cakes', 'Biscuits'],
  'Snacks':        ['Chips', 'Dry Fruits', 'Chocolates', 'Cereals', 'Honey', 'Oil', 'Pulses', 'Spices'],
  'Beverages':     ['Juice', 'Tea Coffee', 'Energy', 'Water'],
  'Household':     ['Cleaning', 'Laundry'],
  'Personal Care': ['Skincare', 'Hair', 'Oral'],
};

const EMPTY = {
  name:'', category:'Fruits', subCategory:'', price:'', discountedPrice:'',
  unit:'1 kg', stock:'', image:'', images:[], description:'',
  tags:[], tagsInput:'',
  isFeatured:false, isExpress:false,
};

const SellerProductsPage = () => {
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(EMPTY);
  const [saving, setSaving]       = useState(false);

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try { setProducts(await getSellerProducts()); }
    catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setForm(EMPTY); setEditing(null); setShowModal(true); };

  const openEdit = (p) => {
    setForm({
      ...p,
      price:           String(p.price),
      discountedPrice: String(p.discountedPrice || ''),
      stock:           String(p.stock || ''),
      subCategory:     p.subCategory || '',
      tags:            p.tags || [],
      tagsInput:       (p.tags || []).join(', '),
    });
    setEditing(p);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.price) { toast.error('Name and price required'); return; }
    setSaving(true);
    try {
      const { tagsInput, ...rest } = form;
      const payload = {
        ...rest,
        price:           Number(form.price),
        discountedPrice: Number(form.discountedPrice) || undefined,
        stock:           Number(form.stock) || 0,
        image:           form.images?.[0] || form.image || '',
        images:          form.images || [],
        tags:            form.tags || [],
      };
      if (editing) {
        const updated = await updateSellerProduct(editing._id, payload);
        setProducts(prev => prev.map(p => p._id === editing._id ? updated : p));
        toast.success('Product updated!');
      } else {
        const created = await createSellerProduct(payload);
        setProducts(prev => [created, ...prev]);
        toast.success('Product added!');
      }
      setShowModal(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await deleteSellerProduct(id);
      setProducts(p => p.filter(x => x._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-800 dark:text-white">My Products</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{products.length} products listed</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl transition-all shadow-md">
          <Plus size={16}/> Add Product
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"/>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <Package size={50} className="text-gray-300 mx-auto mb-4"/>
          <h3 className="text-lg font-black text-gray-700 dark:text-gray-200">No products yet</h3>
          <p className="text-gray-400 text-sm mt-1">Add your first product to start selling</p>
          <button onClick={openAdd} className="mt-4 px-6 py-2.5 bg-green-500 text-white font-bold rounded-xl hover:bg-green-600 transition-all">
            Add Product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map(p => (
            <div key={p._id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className="relative h-36 bg-gray-50 dark:bg-gray-700">
                <img src={p.image} alt={p.name} className="w-full h-full object-contain p-3"
                  onError={e => { e.target.src = `https://via.placeholder.com/200x144/f0fdf4/16a34a?text=${encodeURIComponent(p.name)}`; }}/>
                {p.stock === 0 && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="bg-red-500 text-white text-xs font-black px-3 py-1 rounded-full">OUT OF STOCK</span>
                  </div>
                )}
                {p.stock > 0 && p.stock <= 5 && (
                  <div className="absolute top-2 right-2 bg-yellow-400 text-gray-900 text-[10px] font-black px-2 py-0.5 rounded-full">
                    Only {p.stock} left!
                  </div>
                )}
              </div>
              <div className="p-3">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="text-xs font-bold text-green-600 dark:text-green-400">{p.category}</p>
                  {p.subCategory && <span className="text-xs text-gray-400">› {p.subCategory}</span>}
                </div>
                <h3 className="font-bold text-gray-800 dark:text-white text-sm truncate mt-0.5">{p.name}</h3>
                <p className="text-xs text-gray-400">{p.unit}</p>
                <div className="flex items-center justify-between mt-2">
                  <div>
                    <span className="font-black text-gray-900 dark:text-white">₹{p.discountedPrice || p.price}</span>
                    {p.discountedPrice && <span className="text-xs text-gray-400 line-through ml-1">₹{p.price}</span>}
                  </div>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${p.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                    {p.stock > 0 ? `Stock: ${p.stock}` : 'Out of Stock'}
                  </span>
                </div>
                {p.tags?.length > 0 && (
                  <p className="text-[10px] text-gray-400 mt-1 truncate">🔍 {p.tags.slice(0,4).join(', ')}{p.tags.length > 4 ? '...' : ''}</p>
                )}
                <div className="flex gap-2 mt-3">
                  <button onClick={() => openEdit(p)} className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors">
                    <Edit2 size={12}/> Edit
                  </button>
                  <button onClick={() => handleDelete(p._id)} className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-xl text-xs font-bold hover:bg-red-100 transition-colors">
                    <Trash2 size={12}/> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Add / Edit Modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
              <h2 className="font-black text-lg text-gray-800 dark:text-white">
                {editing ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700">
                <X size={18}/>
              </button>
            </div>

            <div className="p-5 space-y-3">
              {/* Text fields */}
              {[
                { key:'name',           label:'Product Name *',       placeholder:'e.g. Fresh Alphonso Mangoes' },
                { key:'price',          label:'Original Price (₹) *', placeholder:'99',  type:'number' },
                { key:'discountedPrice',label:'Sale Price (₹)',        placeholder:'79 (optional)', type:'number' },
                { key:'unit',           label:'Unit / Quantity',       placeholder:'1 kg / 500g / 6 pcs' },
                { key:'stock',          label:'Stock Quantity *',      placeholder:'50',  type:'number' },
                { key:'description',    label:'Description',           placeholder:'Brief description...' },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">{f.label}</label>
                  <input
                    type={f.type || 'text'}
                    value={form[f.key] || ''}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white"
                  />
                </div>
              ))}

              {/* Category */}
              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Category *</label>
                <select
                  value={form.category}
                  onChange={e => setForm(p => ({ ...p, category: e.target.value, subCategory: '' }))}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white"
                >
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>

              {/* Sub Category */}
              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">
                  Sub Category <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <select
                  value={form.subCategory || ''}
                  onChange={e => setForm(p => ({ ...p, subCategory: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white"
                >
                  <option value="">-- Select Sub Category --</option>
                  {(SUBCATEGORY_MAP[form.category] || []).map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Search Keywords — hidden from customers */}
              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">
                  Search Keywords
                  <span className="ml-1 text-gray-400 font-normal">(hidden from customers)</span>
                </label>
                <input
                  type="text"
                  value={form.tagsInput || ''}
                  onChange={e => setForm(p => ({
                    ...p,
                    tagsInput: e.target.value,
                    tags: e.target.value.split(',').map(t => t.trim().toLowerCase()).filter(Boolean),
                  }))}
                  placeholder="e.g. aam, mango, kairi, आम, keri, ambaa"
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-500 bg-gray-50 dark:bg-gray-700/50 text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white"
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  Separate with commas. Add local names, Hindi/Maithili names, alternate spellings — customers won't see these but will find the product when searching.
                </p>
                {form.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {form.tags.map(tag => (
                      <span key={tag} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-[10px] font-semibold rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Toggles */}
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isFeatured}
                    onChange={e => setForm(p => ({ ...p, isFeatured: e.target.checked }))}
                    className="accent-green-500 w-4 h-4"/>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">⭐ Featured</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isExpress}
                    onChange={e => setForm(p => ({ ...p, isExpress: e.target.checked }))}
                    className="accent-green-500 w-4 h-4"/>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">⚡ Express Delivery</span>
                </label>
              </div>
            </div>

            {/* Image uploader */}
            <div className="border-t border-gray-100 dark:border-gray-700 pt-3 mt-1">
              <ImageUploader
                images={form.images?.length > 0 ? form.images : form.image ? [form.image] : []}
                onChange={(urls) => setForm(p => ({ ...p, images: urls, image: urls[0] || '' }))}
                maxImages={6}
              />
            </div>

            {/* Footer */}
            <div className="flex gap-3 p-5 border-t border-gray-100 dark:border-gray-700">
              <button onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-xl font-bold text-gray-700 dark:text-gray-200">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl disabled:opacity-70">
                {saving
                  ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                  : <><Save size={14}/> Save</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerProductsPage;
