import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { notificationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './NotificationDropdown.css'; // Let's add basic styles inline or in a separate file

export default function NotificationDropdown() {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const fetchUnread = () => {
        if (!user) return;
        notificationAPI.getUnread()
            .then(res => setNotifications(res.data))
            .catch(err => console.error("Error fetching notifications:", err));
    };

    useEffect(() => {
        fetchUnread();
        const interval = setInterval(fetchUnread, 30000); // Check every 30s
        return () => clearInterval(interval);
    }, [user]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleMarkAsRead = async (id, e) => {
        e.stopPropagation();
        try {
            await notificationAPI.markAsRead(id);
            setNotifications(prev => prev.filter(n => n.id !== id));
        } catch (err) {
            console.error("Failed to mark as read");
        }
    };

    if (!user) return null;

    return (
        <div className="nav-notification" ref={dropdownRef}>
            <button className="nav-link notification-link" onClick={() => setIsOpen(!isOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative' }}>
                🔔
                {notifications.length > 0 && <span className="notification-badge">{notifications.length}</span>}
            </button>

            {isOpen && (
                <div className="notification-dropdown">
                    <div className="notification-dropdown-header">
                        <h4>Notifications</h4>
                    </div>
                    <div className="notification-list">
                        {notifications.length === 0 ? (
                            <p className="no-notifications">No new messages</p>
                        ) : (
                            notifications.map(n => (
                                <div key={n.id} className="notification-item">
                                    <div className="notification-message">{n.message}</div>
                                    <div className="notification-footer">
                                        <span className="notification-time">{new Date(n.createdAt).toLocaleDateString()}</span>
                                        <button className="btn-read" onClick={(e) => handleMarkAsRead(n.id, e)}>Mark Read</button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
