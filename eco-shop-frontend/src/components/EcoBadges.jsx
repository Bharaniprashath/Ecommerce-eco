import { LeafIcon, GlobeIcon, StarIcon, AwardIcon, CheckCircleIcon, LockIcon } from './Icons';
import './EcoBadges.css';

const BADGE_THRESHOLDS = [
    { name: 'Bronze Leaf', icon: <LeafIcon size={22} />, color: '#cd7f32', threshold: 0 },
    { name: 'Silver Leaf', icon: <LeafIcon size={22} />, color: '#adb5bd', threshold: 10 },
    { name: 'Gold Leaf', icon: <StarIcon size={22} />, color: '#f4a261', threshold: 30 },
    { name: 'Planet Protector', icon: <GlobeIcon size={22} />, color: '#2d6a4f', threshold: 100 },
];

export default function EcoBadges({ totalCarbonSaved = 0 }) {
    return (
        <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ marginBottom: '20px', color: 'var(--gray-800)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AwardIcon size={22} /> Eco Achievement Badges
            </h3>
            <div className="eco-badges-grid">
                {BADGE_THRESHOLDS.map((b) => {
                    const unlocked = totalCarbonSaved >= b.threshold;
                    return (
                        <div
                            key={b.name}
                            className={`eco-badge-item ${unlocked ? '' : 'eco-badge-locked'}`}
                        >
                            <div className="eco-badge-circle" style={{ background: b.color }}>
                                <span>{b.icon}</span>
                            </div>
                            <span className="eco-badge-name">{b.name}</span>
                            {unlocked ? (
                                <span className="eco-badge-unlock-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <CheckCircleIcon size={14} /> Unlocked
                                </span>
                            ) : (
                                <span className="eco-badge-lock-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <LockIcon size={14} /> {b.threshold} kg to unlock
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
