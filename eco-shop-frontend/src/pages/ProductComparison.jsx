import { useState, useEffect } from 'react';
import { productAPI } from '../services/api';
import { LeafIcon, FactoryIcon, StarIcon } from '../components/Icons';
import './ProductComparison.css';

/* ── Inline icons used only in this component ── */
const RupeeIcon = ({ size = 20, ...p }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }} {...p}>
        <path d="M6 3h12" /><path d="M6 8h12" /><path d="m6 13 8.5 8" /><path d="M6 13h3" />
        <path d="M9 13c6.667 0 6.667-10 0-10" />
    </svg>
);

const LayersIcon = ({ size = 20, ...p }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }} {...p}>
        <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
        <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
        <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
    </svg>
);

const ScaleIcon = ({ size = 20, ...p }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }} {...p}>
        <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
        <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
        <path d="M7 21h10" /><path d="M12 3v18" /><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
    </svg>
);

export default function ProductComparison() {
    const [compareListIds, setCompareListIds] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [allProducts, setAllProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const stored = JSON.parse(localStorage.getItem('compareList') || '[]');
        setCompareListIds(stored);
        
        productAPI.getAll({})
            .then(res => setAllProducts(res.data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const toggleCompare = (id) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(selectedIds.filter(x => x !== id));
        } else {
            if (selectedIds.length >= 3) {
                alert("You can only compare up to 3 products at a time.");
                return;
            }
            // Ensure same category
            const productToAdd = allProducts.find(p => p.id === id);
            if (selectedIds.length > 0) {
                const firstSelected = allProducts.find(p => p.id === selectedIds[0]);
                if (firstSelected && productToAdd && firstSelected.category !== productToAdd.category) {
                    alert(`You can only compare products in the same category (${firstSelected.category}).`);
                    return;
                }
            }
            setSelectedIds([...selectedIds, id]);
        }
    };

    const removeProduct = (id) => {
        const updated = compareListIds.filter(x => x !== id);
        setCompareListIds(updated);
        localStorage.setItem('compareList', JSON.stringify(updated));
        if (selectedIds.includes(id)) {
            setSelectedIds(selectedIds.filter(x => x !== id));
        }
    };

    const clearCompareList = () => {
        setCompareListIds([]);
        setSelectedIds([]);
        localStorage.removeItem('compareList');
    };

    const listProducts = compareListIds.map(id => allProducts.find(p => p.id === id)).filter(Boolean);
    const activeProducts = selectedIds.map(id => allProducts.find(p => p.id === id)).filter(Boolean);
    const ready = activeProducts.length > 1;

    // Helper functions to identify winners
    const getBestValue = (products, key, lowerIsBetter) => {
        if (!products || products.length === 0) return null;
        let best = products[0][key];
        for (let i = 1; i < products.length; i++) {
            if (lowerIsBetter) {
                if (products[i][key] < best) best = products[i][key];
            } else {
                if (products[i][key] > best) best = products[i][key];
            }
        }
        return best;
    };

    const bestCarbon = getBestValue(activeProducts, 'carbonFootprintKg', true);
    const bestPrice = getBestValue(activeProducts, 'price', true);
    const bestEco = getBestValue(activeProducts, 'ecoRating', false);
    const bestStock = getBestValue(activeProducts, 'stock', false);

    const greenWinnerName = activeProducts.find(p => p.carbonFootprintKg === bestCarbon)?.name || '';

    return (
        <div className="page comparison-page">
            <div className="container">
                <div className="page-header">
                    <h1><ScaleIcon size={28} style={{ marginRight: '10px' }} /> Compare Products</h1>
                    <p>Select up to 3 products to compare their eco credentials side by side</p>
                </div>

                {/* ── Compare List ── */}
                <div className="comparison-selector card" style={{ padding: '24px', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h2 style={{ fontSize: '1.2rem', marginBottom: 0 }}>Your Comparison List</h2>
                        {compareListIds.length > 0 && (
                            <button className="btn btn-sm btn-danger" onClick={clearCompareList}>Clear List</button>
                        )}
                    </div>
                    
                    {loading ? (
                        <div className="spinner"></div>
                    ) : listProducts.length === 0 ? (
                        <p style={{ color: 'var(--gray-500)', fontStyle: 'italic' }}>
                            You haven't added any products to compare yet. Go to a product page and click "Add to Compare".
                        </p>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                            {listProducts.map(p => (
                                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--bg-elevated)', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--glass-border)' }}>
                                    <input 
                                        type="checkbox" 
                                        checked={selectedIds.includes(p.id)}
                                        onChange={() => toggleCompare(p.id)}
                                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                                    />
                                    <div style={{ flex: 1 }}>
                                        <strong>{p.name}</strong>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>₹{p.price.toFixed(2)} &middot; {p.carbonFootprintKg} kg CO₂</div>
                                    </div>
                                    <button 
                                        onClick={() => removeProduct(p.id)}
                                        title="Remove from list"
                                        style={{ background: 'transparent', color: 'var(--gray-500)', padding: '4px', cursor: 'pointer', transition: 'color 0.2s' }}>
                                        &times;
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* ── Comparison Table ── */}
                {!ready ? (
                    <div className="comparison-empty animate-in">
                        <ScaleIcon size={48} />
                        <h2>Select at least two products</h2>
                        <p>Check the boxes above to view a detailed comparison grid</p>
                    </div>
                ) : (
                    <div className="animate-in" style={{ marginTop: '24px', overflowX: 'auto' }}>
                        {bestCarbon && (
                            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                                <span className="green-winner-badge">
                                    <LeafIcon size={16} />
                                    Green Winner: {greenWinnerName}
                                </span>
                            </div>
                        )}

                        <table className="comparison-grid">
                            <thead>
                                <tr>
                                    <th>Attribute</th>
                                    {activeProducts.map(p => (
                                        <th key={p.id} className="product-header">
                                            <span className="product-header-name">{p.name}</span>
                                            <span className="product-header-category">{p.category}</span>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td><RupeeIcon size={18} /> Price</td>
                                    {activeProducts.map(p => (
                                        <td key={p.id} className={p.price === bestPrice ? 'winner' : ''}>₹{p.price.toFixed(2)}</td>
                                    ))}
                                </tr>
                                <tr>
                                    <td><LayersIcon size={18} /> Material</td>
                                    {activeProducts.map(p => (
                                        <td key={p.id}>{p.material || p.category}</td>
                                    ))}
                                </tr>
                                <tr className="green-winner-row">
                                    <td><LeafIcon size={18} /> Carbon Score</td>
                                    {activeProducts.map(p => (
                                        <td key={p.id} className={p.carbonFootprintKg === bestCarbon ? 'winner' : ''}>{p.carbonFootprintKg} kg CO₂</td>
                                    ))}
                                </tr>
                                <tr>
                                    <td><StarIcon size={18} /> Eco Rating</td>
                                    {activeProducts.map(p => (
                                        <td key={p.id} className={p.ecoRating === bestEco ? 'winner' : ''}>{p.ecoRating}/5</td>
                                    ))}
                                </tr>
                                <tr>
                                    <td><FactoryIcon size={18} /> Stock</td>
                                    {activeProducts.map(p => (
                                        <td key={p.id} className={p.stock === bestStock ? 'winner' : ''}>{p.stock} units</td>
                                    ))}
                                </tr>
                                <tr>
                                    <td><LeafIcon size={18} /> Eco-Friendly</td>
                                    {activeProducts.map(p => (
                                        <td key={p.id} className={p.isEcoFriendly ? 'winner' : ''}>{p.isEcoFriendly ? 'Yes' : 'No'}</td>
                                    ))}
                                </tr>
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
