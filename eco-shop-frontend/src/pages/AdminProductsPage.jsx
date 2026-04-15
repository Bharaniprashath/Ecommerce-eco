import { useState, useEffect, useMemo } from 'react';
import { productAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PackageIcon, LeafIcon, FactoryIcon } from '../components/Icons';
import './AdminProductsPage.css';

/* ── Material emission factors (mirrors backend) ── */
const MATERIALS = [
    { key: 'PLASTIC', label: 'Plastic', factor: 6.0 },
    { key: 'ORGANIC_COTTON', label: 'Organic Cotton', factor: 2.3 },
    { key: 'RECYCLED_STEEL', label: 'Recycled Steel', factor: 1.9 },
    { key: 'BAMBOO', label: 'Bamboo', factor: 0.5 },
    { key: 'WOOD', label: 'Wood', factor: 0.8 },
];
const PACKAGING_BASELINE = 0.2;

/** Live client-side carbon preview: C = (w × e) + 0.2 */
function calcCarbonPreview(weight, material) {
    const w = parseFloat(weight);
    if (!w || w <= 0 || !material) return null;
    const mat = MATERIALS.find(m => m.key === material);
    const factor = mat ? mat.factor : 3.0;
    return Math.round(((w * factor) + PACKAGING_BASELINE) * 100) / 100;
}

const emptyForm = {
    name: '', description: '', price: '', imageUrl: '',
    category: 'Clothing', ecoRating: 3,
    weight: '', material: 'ORGANIC_COTTON',
    isEcoFriendly: false, stock: 100,
};

export default function AdminProductsPage() {
    const { user } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [imageFile, setImageFile] = useState(null);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const categories = ['Clothing', 'Home', 'Personal Care', 'Electronics', 'Food & Drink'];

    /* Live carbon preview */
    const carbonPreview = useMemo(
        () => calcCarbonPreview(form.weight, form.material),
        [form.weight, form.material]
    );

    const fetchProducts = () => {
        setLoading(true);
        const params = user?.role === 'SELLER' ? { sellerId: user.userId } : {};
        productAPI.getAll(params)
            .then(res => setProducts(res.data))
            .catch(() => { })
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchProducts(); }, []);

    const openCreate = () => {
        setEditingId(null);
        setForm(emptyForm);
        setImageFile(null);
        setShowForm(true);
        setMessage('');
    };

    const openEdit = (p) => {
        setEditingId(p.id);
        setForm({
            name: p.name, description: p.description, price: p.price,
            imageUrl: p.imageUrl, category: p.category, ecoRating: p.ecoRating,
            weight: p.weight || '', material: p.material || 'ORGANIC_COTTON',
            isEcoFriendly: p.isEcoFriendly, stock: p.stock,
        });
        setImageFile(null);
        setShowForm(true);
        setMessage('');
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                price: parseFloat(form.price),
                ecoRating: parseInt(form.ecoRating),
                stock: parseInt(form.stock),
                weight: form.weight ? parseFloat(form.weight) : null,
                material: form.material || null,
                // carbonFootprintKg is calculated on the backend from weight + material
            };
            
            const formData = new FormData();
            formData.append('product', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
            if (imageFile) {
                formData.append('image', imageFile);
            }

            if (editingId) {
                await productAPI.update(editingId, formData);
                setMessage('✅ Product updated!');
            } else {
                await productAPI.create(formData);
                setMessage('✅ Product created!');
            }
            setShowForm(false);
            fetchProducts();
        } catch (err) {
            setMessage('❌ ' + (err.response?.data?.error || 'Save failed'));
        } finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await productAPI.delete(id);
            setMessage('✅ Product deleted');
            fetchProducts();
        } catch {
            setMessage('❌ Delete failed');
        }
    };

    const handleChange = (field, value) => setForm({ ...form, [field]: value });

    return (
        <div className="page admin-page">
            <div className="container">
                <div className="page-header">
                    <h1><PackageIcon size={28} style={{ marginRight: '10px' }} /> Product Management</h1>
                    <p>Create, edit, and manage your product catalog</p>
                </div>

                {message && (
                    <div className={`alert ${message.startsWith('✅') ? 'alert-success' : 'alert-error'}`}>
                        {message}
                    </div>
                )}

                <div className="admin-toolbar">
                    <span className="admin-count">{products.length} products</span>
                    {user?.role === 'SELLER' && (
                        <button className="btn btn-primary" onClick={openCreate}>+ Add Product</button>
                    )}
                </div>

                {/* ── Create / Edit Form ── */}
                {showForm && (
                    <div className="admin-form-overlay animate-fade" onClick={() => setShowForm(false)}>
                        <div className="admin-form card animate-in" onClick={e => e.stopPropagation()}>
                            <h2>{editingId ? 'Edit Product' : 'New Product'}</h2>
                            <form onSubmit={handleSave}>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Product Name *</label>
                                        <input className="form-input" value={form.name}
                                            onChange={e => handleChange('name', e.target.value)} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Category</label>
                                        <select className="form-input" value={form.category}
                                            onChange={e => handleChange('category', e.target.value)}>
                                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea className="form-input" rows="3" value={form.description}
                                        onChange={e => handleChange('description', e.target.value)} />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Price (₹) *</label>
                                        <input className="form-input" type="number" step="0.01" min="0"
                                            value={form.price} onChange={e => handleChange('price', e.target.value)} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Stock *</label>
                                        <input className="form-input" type="number" min="0"
                                            value={form.stock} onChange={e => handleChange('stock', e.target.value)} required />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Product Image Upload</label>
                                    <input className="form-input" type="file" accept="image/*"
                                        onChange={e => setImageFile(e.target.files[0])} />
                                    {form.imageUrl && !imageFile && (
                                        <p style={{fontSize: '0.85rem', marginTop: '4px', color: 'var(--emerald-400)'}}>Current image URL: {form.imageUrl}</p>
                                    )}
                                </div>

                                {/* ── Carbon Footprint Calculator ── */}
                                <div className="carbon-calc-section">
                                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                        <FactoryIcon size={20} /> Carbon Footprint Calculator
                                    </h3>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)', marginBottom: '12px' }}>
                                        Enter the product weight and material — the carbon footprint is calculated automatically using: <strong>C = (weight × emission factor) + 0.2</strong>
                                    </p>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Weight (kg) *</label>
                                            <input className="form-input" type="number" step="0.01" min="0"
                                                placeholder="e.g. 0.5"
                                                value={form.weight}
                                                onChange={e => handleChange('weight', e.target.value)} required />
                                        </div>
                                        <div className="form-group">
                                            <label>Material *</label>
                                            <select className="form-input" value={form.material}
                                                onChange={e => handleChange('material', e.target.value)}>
                                                {MATERIALS.map(m => (
                                                    <option key={m.key} value={m.key}>
                                                        {m.label} (×{m.factor} kg CO₂/kg)
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    {/* Live carbon preview */}
                                    {carbonPreview !== null && (
                                        <div className="carbon-preview">
                                            <FactoryIcon size={18} />
                                            <span>Estimated Carbon Footprint: </span>
                                            <strong>{carbonPreview} kg CO₂</strong>
                                        </div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Eco Rating (1-5)</label>
                                    <input className="form-input" type="number" min="1" max="5"
                                        value={form.ecoRating}
                                        onChange={e => handleChange('ecoRating', e.target.value)} />
                                </div>

                                <div className="form-group eco-check">
                                    <label>
                                        <input type="checkbox" checked={form.isEcoFriendly}
                                            onChange={e => handleChange('isEcoFriendly', e.target.checked)} />
                                        <LeafIcon size={16} style={{ marginLeft: '8px', marginRight: '4px' }} /> Mark as Eco-Friendly
                                    </label>
                                </div>

                                <div className="form-actions">
                                    <button type="submit" className="btn btn-primary" disabled={saving}>
                                        {saving ? 'Saving...' : (editingId ? 'Update Product' : 'Create Product')}
                                    </button>
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* ── Product Table ── */}
                {loading ? (
                    <div className="spinner"></div>
                ) : (
                    <div className="admin-table-wrapper card">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>CO₂ (kg)</th>
                                    <th>Material</th>
                                    <th>Eco</th>
                                    <th>Stock</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map(p => (
                                    <tr key={p.id}>
                                        <td>
                                            <div className="admin-product-cell">
                                                <img src={p.imageUrl} alt={p.name} className="admin-thumb" />
                                                <span className="admin-product-name">{p.name}</span>
                                            </div>
                                        </td>
                                        <td>{p.category}</td>
                                        <td>₹{p.price.toFixed(2)}</td>
                                        <td>
                                            <span className={`badge ${p.carbonFootprintKg < 3 ? 'badge-eco' : 'badge-carbon'}`}>
                                                {p.carbonFootprintKg}
                                            </span>
                                        </td>
                                        <td>{p.material || '—'}</td>
                                        <td>{p.isEcoFriendly ? <LeafIcon size={18} style={{ color: '#10b981' }} /> : '—'}</td>
                                        <td>{p.stock}</td>
                                        <td>
                                            <div className="admin-actions">
                                                {user?.role === 'SELLER' && (
                                                    <button className="btn btn-sm btn-secondary" onClick={() => openEdit(p)}>
                                                        Edit
                                                    </button>
                                                )}
                                                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {products.length === 0 && (
                            <div className="admin-empty">
                                <p>No products yet. Click <strong>+ Add Product</strong> to get started.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
