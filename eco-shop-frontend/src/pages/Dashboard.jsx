import { useState, useEffect } from 'react';
import { carbonAPI } from '../services/api';
import StatCard from '../components/StatCard';
import CarbonTrendChart from '../components/CarbonTrendChart';
import EcoBadges from '../components/EcoBadges';
import TopProductsChart from '../components/TopProductsChart';
import { SeedlingIcon, LeafIcon, BarChartIcon, TrendingDownIcon, AlertTriangleIcon } from '../components/Icons';
import './Dashboard.css';

const MOCK_STATS = {
    totalCarbonSaved: 42,
    monthlyFootprint: 8.5,
    monthlyCarbonSaved: 6.2,
};

const MOCK_TREND = [
    { month: 'Jan', carbon: 12 },
    { month: 'Feb', carbon: 18 },
    { month: 'Mar', carbon: 25 },
    { month: 'Apr', carbon: 22 },
    { month: 'May', carbon: 35 },
    { month: 'Jun', carbon: 42 },
];

const MOCK_PRODUCTS = [
    { productName: 'Bamboo Toothbrush', carbonSaved: 12 },
    { productName: 'Steel Bottle', carbonSaved: 8 },
    { productName: 'Organic Tote Bag', carbonSaved: 6 },
    { productName: 'Recycled Notebook', carbonSaved: 4 },
    { productName: 'Eco Soap Bar', carbonSaved: 3 },
];

export default function Dashboard() {
    const [stats, setStats] = useState(MOCK_STATS);
    const [trend, setTrend] = useState(MOCK_TREND);
    const [products, setProducts] = useState(MOCK_PRODUCTS);
    const [loading, setLoading] = useState(true);
    const [usingMock, setUsingMock] = useState(false);

    useEffect(() => {
        async function fetchData() {
            try {
                const [statsRes, trendRes, productsRes] = await Promise.all([
                    carbonAPI.getUserStats(),
                    carbonAPI.getMonthlyTrend(),
                    carbonAPI.getTopProducts(),
                ]);
                setStats(statsRes.data);
                setTrend(trendRes.data);
                setProducts(productsRes.data);
            } catch {
                console.log('Using mock data (backend unavailable)');
                setUsingMock(true);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="page container">
                <div className="spinner" style={{ marginTop: '200px' }}></div>
            </div>
        );
    }

    return (
        <div className="page container dashboard animate-in">
            {/* Page Header */}
            <div className="page-header">
                <h1><SeedlingIcon size={28} style={{ marginRight: '10px' }} /> Carbon Insights Dashboard</h1>
                <p>Track your environmental impact and eco achievements</p>
                {usingMock && (
                    <span style={{ fontSize: '0.85rem', color: 'var(--gray-500)', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <AlertTriangleIcon size={14} /> Showing sample data – place orders to see real stats
                    </span>
                )}
            </div>

            {/* Summary Cards */}
            <div className="dashboard-cards">
                <StatCard
                    icon={<LeafIcon size={24} />}
                    value={`${stats.totalCarbonSaved} kg`}
                    label="Total Carbon Saved"
                    color="#2d6a4f"
                />
                <StatCard
                    icon={<BarChartIcon size={24} />}
                    value={`${stats.monthlyFootprint} kg`}
                    label="Monthly Carbon Footprint"
                    color="#e76f51"
                />
                <StatCard
                    icon={<TrendingDownIcon size={24} />}
                    value={`${stats.monthlyCarbonSaved} kg`}
                    label="Monthly Carbon Saved"
                    color="#457b9d"
                />
            </div>

            {/* Carbon Trend Chart */}
            <div className="dashboard-section">
                <CarbonTrendChart data={trend} />
            </div>

            {/* Two-column: Badges + Top Products */}
            <div className="dashboard-grid-2">
                <div className="dashboard-section">
                    <EcoBadges totalCarbonSaved={stats.totalCarbonSaved} />
                </div>
                <div className="dashboard-section">
                    <TopProductsChart data={products} />
                </div>
            </div>
        </div>
    );
}
