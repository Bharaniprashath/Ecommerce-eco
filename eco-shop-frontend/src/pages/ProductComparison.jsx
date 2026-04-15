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

const CalculatorIcon = ({ size = 20, ...p }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }} {...p}>
        <rect width="16" height="20" x="4" y="2" rx="2" />
        <line x1="8" x2="16" y1="6" y2="6" /><line x1="16" x2="16" y1="14" y2="18" />
        <path d="M16 10h.01" /><path d="M12 10h.01" /><path d="M8 10h.01" />
        <path d="M12 14h.01" /><path d="M8 14h.01" /><path d="M12 18h.01" /><path d="M8 18h.01" />
    </svg>
);

/**
 * Determine the winner for a numeric field (lower is better by default).
 * Returns 'A', 'B', or 'tie'.
 */
function getWinner(valA, valB, lowerIsBetter = true) {
    if (valA === valB) return 'tie';
    if (lowerIsBetter) return valA < valB ? 'A' : 'B';
    return valA > valB ? 'A' : 'B';
}

export default function ProductComparison() {
    const [products, setProducts] = useState([]);
    const [idA, setIdA] = useState('');
    const [idB, setIdB] = useState('');
    const [productA, setProductA] = useState(null);
    const [productB, setProductB] = useState(null);
    const [loading, setLoading] = useState(true);

    /* ── Calculator state ── */
    const [calcWeight, setCalcWeight] = useState('');
    const [calcMaterial, setCalcMaterial] = useState('ORGANIC_COTTON');
    const [calcResult, setCalcResult] = useState(null);
    const [calcLoading, setCalcLoading] = useState(false);

    const MATERIALS = [
        { key: 'PLASTIC', label: 'Plastic', factor: 6.0 },
        { key: 'ORGANIC_COTTON', label: 'Organic Cotton', factor: 2.3 },
        { key: 'RECYCLED_STEEL', label: 'Recycled Steel', factor: 1.9 },
        { key: 'BAMBOO', label: 'Bamboo', factor: 0.5 },
        { key: 'WOOD', label: 'Wood', factor: 0.8 },
    ];

    useEffect(() => {
        productAPI.getAll({})
            .then(res => setProducts(res.data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (idA) {
            productAPI.getById(idA)
                .then(res => setProductA(res.data))
                .catch(() => setProductA(null));
        } else {
            setProductA(null);
        }
    }, [idA]);

    useEffect(() => {
        if (idB) {
            productAPI.getById(idB)
                .then(res => setProductB(res.data))
                .catch(() => setProductB(null));
        } else {
            setProductB(null);
        }
    }, [idB]);

    const handleCalculate = async (e) => {
        e.preventDefault();
        if (!calcWeight) return;
        setCalcLoading(true);
        try {
            const res = await fetch('/api/carbon/calculate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({
                    weight: parseFloat(calcWeight),
                    material: calcMaterial,
                }),
            });
            const data = await res.json();
            setCalcResult(data);
        } catch (err) {
            console.error('Calculation failed', err);
        } finally {
            setCalcLoading(false);
        }
    };

    const ready = productA && productB;

    const rows = ready ? [
        {
            label: 'Price',
            icon: <RupeeIcon size={18} />,
            valA: `₹${productA.price.toFixed(2)}`,
            valB: `₹${productB.price.toFixed(2)}`,
            winner: getWinner(productA.price, productB.price, true),
        },
        {
            label: 'Material',
            icon: <LayersIcon size={18} />,
            valA: productA.material || productA.category,
            valB: productB.material || productB.category,
            winner: 'tie',
        },
        {
            label: 'Carbon Score',
            icon: <LeafIcon size={18} />,
            valA: `${productA.carbonFootprintKg} kg CO₂`,
            valB: `${productB.carbonFootprintKg} kg CO₂`,
            winner: getWinner(productA.carbonFootprintKg, productB.carbonFootprintKg, true),
            isCarbon: true,
        },
        {
            label: 'Eco Rating',
            icon: <StarIcon size={18} />,
            valA: `${productA.ecoRating}/5`,
            valB: `${productB.ecoRating}/5`,
            winner: getWinner(productA.ecoRating, productB.ecoRating, false),
        },
        {
            label: 'Stock',
            icon: <FactoryIcon size={18} />,
            valA: `${productA.stock} units`,
            valB: `${productB.stock} units`,
            winner: getWinner(productA.stock, productB.stock, false),
        },
    ] : [];

    // Determine the overall Green Winner (lowest carbon)
    const greenWinner = ready
        ? getWinner(productA.carbonFootprintKg, productB.carbonFootprintKg, true)
        : 'tie';

    return (
        <div className="page comparison-page">
            <div className="container">
                <div className="page-header">
                    <h1><ScaleIcon size={28} /> Compare Products</h1>
                    <p>Select two products to compare their eco credentials side by side</p>
                </div>

                {/* ── Product Selectors ── */}
                <div className="comparison-selector card" style={{ padding: '24px' }}>
                    <div className="selector-col">
                        <label>Product A</label>
                        <select className="form-input" value={idA} onChange={e => setIdA(e.target.value)}>
                            <option value="">-- Select product --</option>
                            {products.filter(p => String(p.id) !== String(idB)).map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="selector-col">
                        <label>Product B</label>
                        <select className="form-input" value={idB} onChange={e => setIdB(e.target.value)}>
                            <option value="">-- Select product --</option>
                            {products.filter(p => String(p.id) !== String(idA)).map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* ── Comparison Table ── */}
                {loading ? (
                    <div className="spinner"></div>
                ) : !ready ? (
                    <div className="comparison-empty animate-in">
                        <ScaleIcon size={48} />
                        <h2>Select two products above</h2>
                        <p>Choose Product A and Product B to see a detailed comparison</p>
                    </div>
                ) : (
                    <div className="animate-in" style={{ marginTop: '24px' }}>
                        {/* Green Winner Banner */}
                        {greenWinner !== 'tie' && (
                            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                                <span className="green-winner-badge">
                                    <LeafIcon size={16} />
                                    Green Winner: {greenWinner === 'A' ? productA.name : productB.name}
                                </span>
                            </div>
                        )}

                        <table className="comparison-grid">
                            <thead>
                                <tr>
                                    <th>Attribute</th>
                                    <th className="product-header">
                                        <span className="product-header-name">{productA.name}</span>
                                        <span className="product-header-category">{productA.category}</span>
                                    </th>
                                    <th className="product-header">
                                        <span className="product-header-name">{productB.name}</span>
                                        <span className="product-header-category">{productB.category}</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((row, i) => (
                                    <tr key={i} className={row.isCarbon ? 'green-winner-row' : ''}>
                                        <td>{row.icon} {row.label}</td>
                                        <td className={row.winner === 'A' ? 'winner' : ''}>{row.valA}</td>
                                        <td className={row.winner === 'B' ? 'winner' : ''}>{row.valB}</td>
                                    </tr>
                                ))}
                                <tr>
                                    <td><LeafIcon size={18} /> Eco-Friendly</td>
                                    <td className={productA.isEcoFriendly && !productB.isEcoFriendly ? 'winner' : ''}>
                                        {productA.isEcoFriendly ? 'Yes' : 'No'}
                                    </td>
                                    <td className={productB.isEcoFriendly && !productA.isEcoFriendly ? 'winner' : ''}>
                                        {productB.isEcoFriendly ? 'Yes' : 'No'}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                )}

                {/* ── Carbon Footprint Calculator ── */}
                <div className="calculator-panel card animate-in" style={{ marginTop: '40px', padding: '28px' }}>
                    <h2><CalculatorIcon size={24} /> Carbon Footprint Calculator</h2>
                    <p style={{ color: 'var(--gray-500)', marginBottom: '4px' }}>
                        Calculate footprint using: <strong>C = (weight × emission factor) + 0.2</strong>
                    </p>

                    <form className="calculator-form" onSubmit={handleCalculate}>
                        <div className="form-group">
                            <label>Weight (kg)</label>
                            <input className="form-input" type="number" step="0.1" min="0"
                                placeholder="e.g. 0.5"
                                value={calcWeight} onChange={e => setCalcWeight(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label>Material</label>
                            <select className="form-input" value={calcMaterial} onChange={e => setCalcMaterial(e.target.value)}>
                                {MATERIALS.map(m => (
                                    <option key={m.key} value={m.key}>{m.label} (×{m.factor})</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <button type="submit" className="btn btn-primary" disabled={calcLoading} style={{ marginTop: '24px' }}>
                                {calcLoading ? 'Calculating...' : 'Calculate'}
                            </button>
                        </div>
                    </form>

                    {calcResult && (
                        <div className="calculator-result animate-in">
                            <div>
                                <div className="calculator-result-value">{calcResult.carbonScore}</div>
                                <div className="calculator-result-unit">{calcResult.unit}</div>
                            </div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>
                                Weight: {calcResult.weight} kg · Material: {calcResult.material}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
