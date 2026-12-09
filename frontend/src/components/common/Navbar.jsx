import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n';
import { FaBars, FaBell, FaUserCircle, FaSearch, FaTimes } from 'react-icons/fa';
import notificationService from '../../services/notificationService';

const Navbar = ({ toggleSidebar }) => {
    const { user } = useAuth();
    const { t, lang, setLang } = useI18n();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showNotifications, setShowNotifications] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showSearch, setShowSearch] = useState(false);

    // ✅ Fetch notifications on load and every 30 seconds
    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchNotifications = async () => {
        try {
            const data = await notificationService.getNotifications();
            if (data.success) {
                setNotifications(data.data || []);
                setUnreadCount(data.unreadCount || 0);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    const markAsRead = async (id) => {
        try {
            await notificationService.markAsRead(id);
            fetchNotifications();
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            await notificationService.markAllAsRead();
            fetchNotifications();
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    return (
        <nav className="hqb-bg-white hqb-border-b hqb-border-gray-200 hqb-fixed hqb-top-0 hqb-right-0 hqb-left-0 hqb-z-30 sm:hqb-ml-64 hqb-shadow-sm">
            <div className="hqb-px-4 hqb-py-3 hqb-flex hqb-items-center hqb-justify-between">
                {/* Left side - Hamburger + Search */}
                <div className="hqb-flex hqb-items-center">
                    <button onClick={toggleSidebar} className="sm:hqb-hidden hqb-p-2 hqb-rounded-lg hover:hqb-bg-gray-100 hqb-transition-colors">
                        <FaBars className="hqb-h-5 hqb-w-5 hqb-text-gray-600" />
                    </button>
                    {/* ... search input ... */}
                </div>

                {/* Right side */}
                <div className="hqb-flex hqb-items-center hqb-space-x-3">
                    {/* 语言切换：中文界面显示 EN，英文界面显示 中（与博客一致） */}
                    <button
                        onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
                        title={lang === 'zh' ? 'Switch to English' : '切换到中文'}
                        aria-label={t('switch language')}
                        className="hqb-px-2 hqb-py-1 hqb-rounded-lg hover:hqb-bg-gray-100 hqb-text-sm hqb-font-medium hqb-text-gray-600 hqb-transition-colors"
                    >
                        {t('lang.switch')}
                    </button>

                    {/* ✅ Notifications with real data */}
                    <div className="hqb-relative">
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            className="hqb-p-2 hqb-rounded-lg hover:hqb-bg-gray-100 hqb-transition-colors hqb-relative"
                        >
                            <FaBell className="hqb-h-5 hqb-w-5 hqb-text-gray-600" />
                            {unreadCount > 0 && (
                                <span className="hqb-absolute hqb--top-1 hqb--right-1 hqb-bg-red-500 hqb-text-white hqb-text-xs hqb-rounded-full hqb-h-5 hqb-w-5 hqb-flex hqb-items-center hqb-justify-center">
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                </span>
                            )}
                        </button>

                        {showNotifications && (
                            <div className="hqb-absolute hqb-right-0 hqb-mt-2 hqb-w-80 hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-border hqb-border-gray-200 hqb-py-2 hqb-z-50 hqb-max-h-96 hqb-overflow-y-auto">
                                <div className="hqb-px-4 hqb-py-3 hqb-border-b hqb-border-gray-200 hqb-flex hqb-justify-between hqb-items-center">
                                    <p className="hqb-font-semibold hqb-text-gray-900">{t('nav.notifications')}</p>
                                    {unreadCount > 0 && (
                                        <button 
                                            onClick={markAllAsRead} 
                                            className="hqb-text-xs hqb-text-primary-600 hover:hqb-text-primary-700"
                                        >
                                            {t('notifications.markAll')}
                                        </button>
                                    )}
                                    <button 
                                        onClick={() => setShowNotifications(false)}
                                        className="hqb-text-gray-400 hover:hqb-text-gray-600"
                                    >
                                        <FaTimes className="hqb-h-4 hqb-w-4" />
                                    </button>
                                </div>
                                {notifications.length === 0 ? (
                                    <div className="hqb-px-4 hqb-py-6 hqb-text-center hqb-text-gray-500 hqb-text-sm">
                                        No notifications
                                    </div>
                                ) : (
                                    notifications.map((notif) => (
                                        <div 
                                            key={notif.id} 
                                            className={`hqb-px-4 hqb-py-3 hover:hqb-bg-gray-50 hqb-cursor-pointer hqb-transition-colors hqb-border-b hqb-border-gray-50 last:hqb-border-0 ${
                                                !notif.is_read ? 'hqb-bg-blue-50' : ''
                                            }`}
                                        >
                                            <div className="hqb-flex hqb-items-start">
                                                <div className={`hqb-w-2 hqb-h-2 hqb-rounded-full hqb-mt-1.5 hqb-mr-3 hqb-flex-shrink-0 ${
                                                    !notif.is_read ? 'hqb-bg-blue-500' : 'hqb-bg-gray-300'
                                                }`}></div>
                                                <div className="hqb-flex-1">
                                                    <p className="hqb-text-sm hqb-text-gray-800">{notif.message}</p>
                                                    <p className="hqb-text-xs hqb-text-gray-500 hqb-mt-1">
                                                        {new Date(notif.created_at).toLocaleString()}
                                                    </p>
                                                    {notif.link && (
                                                        <a href={notif.link} className="hqb-text-xs hqb-text-primary-600 hover:hqb-underline">
                                                            View
                                                        </a>
                                                    )}
                                                </div>
                                                {!notif.is_read && (
                                                    <button 
                                                        onClick={() => markAsRead(notif.id)} 
                                                        className="hqb-text-xs hqb-text-gray-400 hover:hqb-text-gray-600"
                                                    >
                                                        ✓
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* User profile */}
                    <div className="hqb-flex hqb-items-center hqb-space-x-3 hqb-border-l hqb-border-gray-200 hqb-pl-3">
                        <div className="hqb-hidden sm:hqb-block hqb-text-right">
                            <p className="hqb-text-sm hqb-font-medium hqb-text-gray-700">{user?.name || t('User')}</p>
                            <p className="hqb-text-xs hqb-text-gray-500 hqb-capitalize">{user?.role || t('Role')}</p>
                        </div>
                        <div className="hqb-w-9 hqb-h-9 hqb-rounded-full hqb-bg-gradient-to-br hqb-from-primary-500 hqb-to-primary-600 hqb-flex hqb-items-center hqb-justify-center hqb-text-white hqb-font-bold hqb-shadow-md">
                            {user?.name?.charAt(0) || 'U'}
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
