import { useState, useEffect } from 'react';
import { notificationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CheckCircleIcon } from '../components/Icons';
import './NotificationsPage.css';

/* ── Bell SVG (inline so we don't need another export) ── */
const BellIcon = ({ size = 20, ...props }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }} {...props}>
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
);

export default function NotificationsPage() {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('unread'); // 'unread' | 'all'

    const fetchNotifications = () => {
        setLoading(true);
        const fetchFn = tab === 'unread' ? notificationAPI.getUnread : notificationAPI.getAll;
        fetchFn()
            .then(res => setNotifications(res.data))
            .catch(err => console.error('Error fetching notifications:', err))
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchNotifications(); }, [tab, user]);

    const handleMarkAsRead = async (id) => {
        try {
            await notificationAPI.markAsRead(id);
            setNotifications(prev => prev.filter(n => n.id !== id));
        } catch (err) {
            console.error('Failed to mark as read');
        }
    };

    const handleMarkAllRead = async () => {
        try {
            for (const n of notifications) {
                await notificationAPI.markAsRead(n.id);
            }
            setNotifications([]);
        } catch (err) {
            console.error('Failed to mark all as read');
        }
    };

    const formatTime = (dateStr) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    return (
        <div className="page notifications-page">
            <div className="container">
                <div className="page-header">
                    <h1><BellIcon size={28} style={{ marginRight: '10px' }} /> Notifications</h1>
                    <p>Stay updated with your account activity</p>
                </div>

                {/* Tab bar + Mark all read */}
                <div className="notif-toolbar">
                    <div className="notif-tabs">
                        <button className={`notif-tab ${tab === 'unread' ? 'active' : ''}`} onClick={() => setTab('unread')}>
                            Unread
                        </button>
                        <button className={`notif-tab ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>
                            All
                        </button>
                    </div>
                    {tab === 'unread' && notifications.length > 0 && (
                        <button className="btn btn-sm btn-secondary" onClick={handleMarkAllRead}>
                            <CheckCircleIcon size={14} style={{ marginRight: '4px' }} /> Mark All Read
                        </button>
                    )}
                </div>

                {/* List */}
                {loading ? (
                    <div className="spinner"></div>
                ) : notifications.length === 0 ? (
                    <div className="notif-empty animate-in">
                        <BellIcon size={48} />
                        <h2>{tab === 'unread' ? 'No unread notifications' : 'No notifications yet'}</h2>
                        <p>When you receive notifications, they'll appear here.</p>
                    </div>
                ) : (
                    <div className="notif-list animate-in">
                        {notifications.map((n, i) => (
                            <div key={n.id} className={`notif-card card ${n.isRead ? 'notif-read' : ''}`}
                                style={{ animationDelay: `${i * 0.04}s` }}>
                                <div className="notif-indicator"></div>
                                <div className="notif-content">
                                    <p className="notif-message">{n.message}</p>
                                    <span className="notif-time">{formatTime(n.createdAt)}</span>
                                </div>
                                {!n.isRead && (
                                    <button className="btn btn-sm btn-secondary notif-mark-btn" onClick={() => handleMarkAsRead(n.id)}>
                                        Mark Read
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
