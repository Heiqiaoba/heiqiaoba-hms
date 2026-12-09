import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaBell, FaCheckDouble } from 'react-icons/fa';
import notificationService from '../services/notificationService';
import { useI18n } from '../i18n';

const NotificationsPage = () => {
    const { t } = useI18n();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all | unread

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const data = await notificationService.getNotifications();
            setNotifications(data?.data || []);
        } catch (error) {
            toast.error(t('Failed to load notifications'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchNotifications(); }, []);

    const handleMarkAll = async () => {
        try {
            await notificationService.markAllAsRead();
            toast.success(t('All marked as read'));
            fetchNotifications();
        } catch (error) {
            toast.error(t('Failed to mark as read'));
        }
    };

    const handleMarkOne = async (id) => {
        try {
            await notificationService.markAsRead(id);
            fetchNotifications();
        } catch (error) {
            toast.error(t('Failed to mark as read'));
        }
    };

    const visible = filter === 'unread'
        ? notifications.filter((n) => !n.is_read)
        : notifications;

    return (
        <div>
            <div className="hqb-flex hqb-justify-between hqb-items-center hqb-mb-6">
                <div>
                    <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{t('notifications.title')}</h1>
                    <p className="hqb-text-sm hqb-text-gray-500 hqb-mt-1">
                        {notifications.filter((n) => !n.is_read).length} unread
                    </p>
                </div>
                <div className="hqb-flex hqb-gap-2">
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="hqb-input-field hqb-w-auto"
                    >
                        <option value="all">{t("All")}</option>
                        <option value="unread">{t("Unread")}</option>
                    </select>
                    <button onClick={handleMarkAll} className="hqb-btn-secondary hqb-flex hqb-items-center hqb-gap-2">
                        <FaCheckDouble />
                        Mark all read
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="hqb-card hqb-text-center hqb-py-12">{t("Loading...")}</div>
            ) : visible.length === 0 ? (
                <div className="hqb-card hqb-text-center hqb-py-12 hqb-text-gray-500">
                    <FaBell className="hqb-text-3xl hqb-mx-auto hqb-mb-3" />
                    No notifications
                </div>
            ) : (
                <div className="hqb-space-y-2">
                    {visible.map((n) => (
                        <div
                            key={n.id}
                            className={`hqb-card hqb-flex hqb-justify-between hqb-items-start ${!n.is_read ? 'hqb-border-l-4 hqb-border-primary-500' : ''}`}
                        >
                            <div>
                                <p className="hqb-font-medium">{n.message}</p>
                                <p className="hqb-text-xs hqb-text-gray-400 hqb-mt-1">
                                    {n.type} · {new Date(n.created_at).toLocaleString()}
                                </p>
                            </div>
                            {!n.is_read && (
                                <button
                                    onClick={() => handleMarkOne(n.id)}
                                    className="hqb-text-sm hqb-text-primary-600 hover:hqb-underline"
                                >
                                    Mark read
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default NotificationsPage;
