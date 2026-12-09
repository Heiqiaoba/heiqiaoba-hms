import { API_URL } from '../services/api';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
    FaUser,
    FaSignOutAlt,
    FaCalendarCheck,
    FaFileInvoice,
    FaBed,
    FaMoneyBillWave,
    FaClock,
    FaEdit,
    FaTimes,
    FaUtensils,      // ✅ Food Orders icon
    FaShoppingCart,  // ✅ Additional food icon
    FaEnvelope,      // ✅ Messages icon
    FaLock           // ✅ Change password icon
} from 'react-icons/fa';
import { useI18n } from '../i18n';

const GuestDashboardPage = () => {
    const { t } = useI18n();
    const [guest, setGuest] = useState(null);
    const [reservations, setReservations] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [foodOrders, setFoodOrders] = useState([]); // ✅ NEW
    const [messages, setMessages] = useState([]);
    const [msgForm, setMsgForm] = useState({ subject: '', content: '' });
    const [msgSending, setMsgSending] = useState(false);
    const [loading, setLoading] = useState(true);
    const [foodLoading, setFoodLoading] = useState(false); // ✅ NEW
    const [activeTab, setActiveTab] = useState('dashboard');
    const [showEditModal, setShowEditModal] = useState(false);
    const [showPwdModal, setShowPwdModal] = useState(false);
    const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
    const [pwdLoading, setPwdLoading] = useState(false);
    const [editLoading, setEditLoading] = useState(false);
    const [editForm, setEditForm] = useState({
        first_name: '',
        last_name: '',
        phone: '',
        address: '',
        city: '',
        country: ''
    });
    const navigate = useNavigate();

    useEffect(() => {
        fetchGuestData();
        fetchFoodOrders(); // ✅ Fetch food orders
        fetchMessages();
    }, []);

    const fetchGuestData = async () => {
        const token = localStorage.getItem('guestToken');
        if (!token) {
            navigate('/guest/login');
            return;
        }

        try {
            const [profileRes, reservationsRes, invoicesRes] = await Promise.all([
                fetch(`${API_URL}/guest/profile`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch(`${API_URL}/guest/reservations`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch(`${API_URL}/guest/invoices`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            const profileData = await profileRes.json();
            const reservationsData = await reservationsRes.json();
            const invoicesData = await invoicesRes.json();

            if (profileData.success) {
                setGuest(profileData.data);
                setEditForm({
                    first_name: profileData.data.first_name || '',
                    last_name: profileData.data.last_name || '',
                    phone: profileData.data.phone || '',
                    address: profileData.data.address || '',
                    city: profileData.data.city || '',
                    country: profileData.data.country || ''
                });
            }
            if (reservationsData.success) setReservations(reservationsData.data);
            if (invoicesData.success) setInvoices(invoicesData.data);
        } catch (error) {
            toast.error(t('Failed to load guest data'));
        } finally {
            setLoading(false);
        }
    };

    // ✅ NEW: Fetch food orders
    const fetchFoodOrders = async () => {
        const token = localStorage.getItem('guestToken');
        if (!token) return;

        try {
            setFoodLoading(true);
            const response = await fetch(`${API_URL}/guest/food-orders`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setFoodOrders(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching food orders:', error);
        } finally {
            setFoodLoading(false);
        }
    };

    const fetchMessages = async () => {
        const token = localStorage.getItem('guestToken');
        if (!token) return;
        try {
            const response = await fetch(`${API_URL}/guest/messages`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) setMessages(data.data || []);
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('guestToken');
        if (!msgForm.subject.trim() || !msgForm.content.trim()) {
            toast.error(t('请填写主题和内容'));
            return;
        }
        setMsgSending(true);
        try {
            const response = await fetch(`${API_URL}/guest/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(msgForm)
            });
            const data = await response.json();
            if (data.success) {
                toast.success('留言已发送');
                setMsgForm({ subject: '', content: '' });
                fetchMessages();
            } else {
                toast.error(data.message || '发送失败');
            }
        } catch (error) {
            toast.error('发送失败，请重试');
        } finally {
            setMsgSending(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('guestToken');
        localStorage.removeItem('guest');
        navigate('/guest/login');
        toast.success(t('Logged out'));
    };

    const handleEditClick = () => {
        setShowEditModal(true);
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('guestToken');
        setPwdLoading(true);
        try {
            const response = await fetch(`${API_URL}/guest/change-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(pwdForm)
            });
            const data = await response.json();
            if (data.success) {
                toast.success('密码已修改');
                setPwdForm({ currentPassword: '', newPassword: '' });
                setShowPwdModal(false);
            } else {
                toast.error(data.message || '修改失败');
            }
        } catch (error) {
            toast.error('修改失败，请重试');
        } finally {
            setPwdLoading(false);
        }
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditForm(prev => ({ ...prev, [name]: value }));
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('guestToken');
        if (!token) {
            toast.error(t('Not authenticated'));
            return;
        }

        setEditLoading(true);
        try {
            const response = await fetch(`${API_URL}/guest/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(editForm)
            });
            const data = await response.json();
            if (data.success) {
                toast.success(t('Profile updated successfully!'));
                setGuest(data.data);
                setShowEditModal(false);
                const storedGuest = JSON.parse(localStorage.getItem('guest') || '{}');
                const updatedGuest = { ...storedGuest, ...data.data };
                localStorage.setItem('guest', JSON.stringify(updatedGuest));
            } else {
                toast.error(data.message || 'Failed to update profile');
            }
        } catch (error) {
            toast.error(t('Network error. Please try again.'));
        } finally {
            setEditLoading(false);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            pending: 'hqb-bg-yellow-100 hqb-text-yellow-800',
            confirmed: 'hqb-bg-blue-100 hqb-text-blue-800',
            checked_in: 'hqb-bg-green-100 hqb-text-green-800',
            checked_out: 'hqb-bg-gray-100 hqb-text-gray-800',
            cancelled: 'hqb-bg-red-100 hqb-text-red-800'
        };
        return colors[status] || 'hqb-bg-gray-100 hqb-text-gray-800';
    };

    const getFoodStatusColor = (status) => {
        const colors = {
            pending: 'hqb-bg-yellow-100 hqb-text-yellow-800',
            preparing: 'hqb-bg-blue-100 hqb-text-blue-800',
            ready: 'hqb-bg-green-100 hqb-text-green-800',
            delivered: 'hqb-bg-purple-100 hqb-text-purple-800',
            cancelled: 'hqb-bg-red-100 hqb-text-red-800'
        };
        return colors[status] || 'hqb-bg-gray-100 hqb-text-gray-800';
    };

    if (loading) {
        return (
            <div className="hqb-min-h-screen hqb-flex hqb-items-center hqb-justify-center">
                <div className="hqb-text-center">
                    <div className="hqb-animate-spin hqb-rounded-full hqb-h-12 hqb-w-12 hqb-border-b-2 hqb-border-primary-600 hqb-mx-auto"></div>
                    <p className="hqb-mt-4 hqb-text-gray-600">{t("Loading your dashboard...")}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="hqb-min-h-screen hqb-bg-gray-50">
            <div className="hqb-max-w-5xl hqb-mx-auto hqb-p-6">
                {/* Header */}
                <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-justify-between hqb-items-start sm:hqb-items-center hqb-mb-6">
                    <div>
                        <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">
                            Welcome back, {guest?.first_name}! 👋
                        </h1>
                        <p className="hqb-text-gray-600">{t("Here's a summary of your stays")}</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="hqb-mt-3 sm:hqb-mt-0 hqb-btn-secondary hqb-flex hqb-items-center hqb-gap-2"
                    >
                        <FaSignOutAlt /> Logout
                    </button>
                </div>

                {/* Quick Stats */}
                <div className="hqb-grid hqb-grid-cols-2 sm:hqb-grid-cols-4 hqb-gap-4 hqb-mb-6">
                    <div className="hqb-card hqb-text-center">
                        <p className="hqb-text-sm hqb-text-gray-600">{t("Total Stays")}</p>
                        <p className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{guest?.total_stays || 0}</p>
                    </div>
                    <div className="hqb-card hqb-text-center">
                        <p className="hqb-text-sm hqb-text-gray-600">{t("Total Spent")}</p>
                        <p className="hqb-text-2xl hqb-font-bold hqb-text-primary-600">${guest?.total_spent || 0}</p>
                    </div>
                    <div className="hqb-card hqb-text-center">
                        <p className="hqb-text-sm hqb-text-gray-600">{t("Upcoming Stays")}</p>
                        <p className="hqb-text-2xl hqb-font-bold hqb-text-blue-600">
                            {reservations.filter(r => r.reservation_status === 'confirmed' || r.reservation_status === 'checked_in').length}
                        </p>
                    </div>
                    <div className="hqb-card hqb-text-center">
                        <p className="hqb-text-sm hqb-text-gray-600">{t("Food Orders")}</p>
                        <p className="hqb-text-2xl hqb-font-bold hqb-text-amber-600">{foodOrders.length}</p>
                    </div>
                </div>

                {/* Profile Card */}
                <div className="hqb-card hqb-mb-6">
                    <div className="hqb-flex hqb-items-center hqb-gap-4">
                        <div className="hqb-w-16 hqb-h-16 hqb-rounded-full hqb-bg-primary-100 hqb-flex hqb-items-center hqb-justify-center hqb-text-primary-600 hqb-font-bold hqb-text-2xl">
                            {guest?.first_name?.[0]}{guest?.last_name?.[0]}
                        </div>
                        <div className="hqb-flex-1">
                            <h2 className="hqb-text-xl hqb-font-semibold">{guest?.first_name} {guest?.last_name}</h2>
                            <p className="hqb-text-gray-600">{guest?.email}</p>
                            <p className="hqb-text-gray-500 hqb-text-sm">{guest?.phone}</p>
                        </div>
                        <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-gap-2">
                            <button
                                onClick={() => setShowPwdModal(true)}
                                className="hqb-btn-secondary hqb-text-sm hqb-flex hqb-items-center hqb-gap-2"
                            >
                                <FaLock /> Change Password
                            </button>
                            <button
                                onClick={handleEditClick}
                                className="hqb-btn-secondary hqb-text-sm hqb-flex hqb-items-center hqb-gap-2"
                            >
                                <FaEdit /> Edit Profile
                            </button>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="hqb-flex hqb-gap-2 hqb-mb-6 hqb-border-b hqb-border-gray-200 hqb-overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`hqb-px-4 hqb-py-2 hqb-border-b-2 hqb-transition-colors hqb-whitespace-nowrap ${
                            activeTab === 'dashboard'
                                ? 'hqb-border-primary-500 hqb-text-primary-600'
                                : 'hqb-border-transparent hqb-text-gray-500 hover:hqb-text-gray-700'
                        }`}
                    >
                        <FaCalendarCheck className="hqb-inline hqb-mr-2" />
                        Reservations
                    </button>
                    <button
                        onClick={() => setActiveTab('invoices')}
                        className={`hqb-px-4 hqb-py-2 hqb-border-b-2 hqb-transition-colors hqb-whitespace-nowrap ${
                            activeTab === 'invoices'
                                ? 'hqb-border-primary-500 hqb-text-primary-600'
                                : 'hqb-border-transparent hqb-text-gray-500 hover:hqb-text-gray-700'
                        }`}
                    >
                        <FaFileInvoice className="hqb-inline hqb-mr-2" />
                        Invoices
                    </button>
                    <button
                        onClick={() => setActiveTab('food')}
                        className={`hqb-px-4 hqb-py-2 hqb-border-b-2 hqb-transition-colors hqb-whitespace-nowrap ${
                            activeTab === 'food'
                                ? 'hqb-border-primary-500 hqb-text-primary-600'
                                : 'hqb-border-transparent hqb-text-gray-500 hover:hqb-text-gray-700'
                        }`}
                    >
                        <FaUtensils className="hqb-inline hqb-mr-2" />
                        Food Orders
                    </button>
                    <button
                        onClick={() => setActiveTab('messages')}
                        className={`hqb-px-4 hqb-py-2 hqb-border-b-2 hqb-transition-colors hqb-whitespace-nowrap ${
                            activeTab === 'messages'
                                ? 'hqb-border-primary-500 hqb-text-primary-600'
                                : 'hqb-border-transparent hqb-text-gray-500 hover:hqb-text-gray-700'
                        }`}
                    >
                        <FaEnvelope className="hqb-inline hqb-mr-2" />
                        Messages
                    </button>
                </div>

                {/* Reservations Tab */}
                {activeTab === 'dashboard' && (
                    <div>
                        <h3 className="hqb-text-lg hqb-font-semibold hqb-mb-3">{t("Your Reservations")}</h3>
                        {reservations.length === 0 ? (
                            <div className="hqb-card hqb-text-center hqb-py-8">
                                <FaCalendarCheck className="hqb-h-12 hqb-w-12 hqb-text-gray-300 hqb-mx-auto hqb-mb-3" />
                                <p className="hqb-text-gray-500">{t("No reservations found.")}</p>
                            </div>
                        ) : (
                            <div className="hqb-space-y-3">
                                {reservations.map((res) => (
                                    <div key={res.id} className="hqb-card hover:hqb-shadow-md hqb-transition">
                                        <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-justify-between hqb-items-start sm:hqb-items-center hqb-gap-3">
                                            <div>
                                                <div className="hqb-flex hqb-items-center hqb-gap-2 hqb-flex-wrap">
                                                    <p className="hqb-font-semibold hqb-text-gray-900">
                                                        Room {res.room_number}
                                                    </p>
                                                    <span className={`hqb-px-2 hqb-py-0.5 hqb-text-xs hqb-font-medium hqb-rounded-full ${getStatusColor(res.reservation_status)}`}>
                                                        {res.reservation_status?.replace('_', ' ')}
                                                    </span>
                                                    <span className="hqb-text-xs hqb-text-gray-500">
                                                        #{res.reservation_number}
                                                    </span>
                                                </div>
                                                <p className="hqb-text-sm hqb-text-gray-600">
                                                    <FaCalendarCheck className="hqb-inline hqb-h-3 hqb-w-3 hqb-mr-1" />
                                                    {res.check_in_date} → {res.check_out_date}
                                                </p>
                                                <p className="hqb-text-sm hqb-text-gray-500">
                                                    {res.adults} adult(s), {res.children} child(ren)
                                                </p>
                                            </div>
                                            <div className="hqb-text-right">
                                                <p className="hqb-text-lg hqb-font-bold hqb-text-primary-600">
                                                    ${res.total_amount}
                                                </p>
                                                {res.deposit_paid > 0 && (
                                                    <p className="hqb-text-xs hqb-text-gray-500">
                                                        Paid: ${res.deposit_paid}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Invoices Tab */}
                {activeTab === 'invoices' && (
                    <div>
                        <h3 className="hqb-text-lg hqb-font-semibold hqb-mb-3">{t("Your Invoices")}</h3>
                        {invoices.length === 0 ? (
                            <div className="hqb-card hqb-text-center hqb-py-8">
                                <FaFileInvoice className="hqb-h-12 hqb-w-12 hqb-text-gray-300 hqb-mx-auto hqb-mb-3" />
                                <p className="hqb-text-gray-500">{t("No invoices found.")}</p>
                            </div>
                        ) : (
                            <div className="hqb-space-y-3">
                                {invoices.map((inv) => (
                                    <div key={inv.id} className="hqb-card hover:hqb-shadow-md hqb-transition">
                                        <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-justify-between hqb-items-start sm:hqb-items-center hqb-gap-3">
                                            <div>
                                                <div className="hqb-flex hqb-items-center hqb-gap-2 hqb-flex-wrap">
                                                    <p className="hqb-font-semibold hqb-text-gray-900">
                                                        {inv.invoice_number}
                                                    </p>
                                                    <span className={`hqb-px-2 hqb-py-0.5 hqb-text-xs hqb-font-medium hqb-rounded-full ${
                                                        inv.status === 'paid' ? 'hqb-bg-green-100 hqb-text-green-800' :
                                                        inv.status === 'overdue' ? 'hqb-bg-red-100 hqb-text-red-800' :
                                                        'hqb-bg-yellow-100 hqb-text-yellow-800'
                                                    }`}>
                                                        {inv.status}
                                                    </span>
                                                </div>
                                                <p className="hqb-text-sm hqb-text-gray-600">
                                                    <FaCalendarCheck className="hqb-inline hqb-h-3 hqb-w-3 hqb-mr-1" />
                                                    {new Date(inv.invoice_date).toLocaleDateString()}
                                                </p>
                                                <p className="hqb-text-sm hqb-text-gray-500">
                                                    Reservation: {inv.reservation_number}
                                                </p>
                                            </div>
                                            <div className="hqb-text-right">
                                                <p className="hqb-text-lg hqb-font-bold hqb-text-primary-600">
                                                    ${inv.total}
                                                </p>
                                                {inv.paid_amount > 0 && (
                                                    <p className="hqb-text-xs hqb-text-gray-500">
                                                        Paid: ${inv.paid_amount}
                                                    </p>
                                                )}
                                                {inv.balance > 0 && (
                                                    <p className="hqb-text-xs hqb-text-red-500">
                                                        Balance: ${inv.balance}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ✅ Food Orders Tab */}
                {activeTab === 'food' && (
                    <div>
                        <h3 className="hqb-text-lg hqb-font-semibold hqb-mb-3">{t("Your Food Orders")}</h3>
                        {foodLoading ? (
                            <div className="hqb-text-center hqb-py-8">
                                <div className="hqb-animate-spin hqb-rounded-full hqb-h-8 hqb-w-8 hqb-border-b-2 hqb-border-primary-600 hqb-mx-auto"></div>
                                <p className="hqb-mt-2 hqb-text-gray-500">{t("Loading food orders...")}</p>
                            </div>
                        ) : foodOrders.length === 0 ? (
                            <div className="hqb-card hqb-text-center hqb-py-8">
                                <FaUtensils className="hqb-h-12 hqb-w-12 hqb-text-gray-300 hqb-mx-auto hqb-mb-3" />
                                <p className="hqb-text-gray-500">{t("No food orders found.")}</p>
                                <p className="hqb-text-sm hqb-text-gray-400">{t("Order food from the hotel restaurant!")}</p>
                            </div>
                        ) : (
                            <div className="hqb-space-y-3">
                                {foodOrders.map((order) => (
                                    <div key={order.id} className="hqb-card hover:hqb-shadow-md hqb-transition">
                                        <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-justify-between hqb-items-start sm:hqb-items-center hqb-gap-3">
                                            <div>
                                                <div className="hqb-flex hqb-items-center hqb-gap-2 hqb-flex-wrap">
                                                    <p className="hqb-font-semibold hqb-text-gray-900">
                                                        Order #{order.id}
                                                    </p>
                                                    <span className={`hqb-px-2 hqb-py-0.5 hqb-text-xs hqb-font-medium hqb-rounded-full ${getFoodStatusColor(order.status)}`}>
                                                        {order.status}
                                                    </span>
                                                </div>
                                                <p className="hqb-text-sm hqb-text-gray-600">
                                                    <FaCalendarCheck className="hqb-inline hqb-h-3 hqb-w-3 hqb-mr-1" />
                                                    {new Date(order.order_date).toLocaleString()}
                                                </p>
                                                {order.item_names && (
                                                    <p className="hqb-text-sm hqb-text-gray-500">
                                                        <FaShoppingCart className="hqb-inline hqb-h-3 hqb-w-3 hqb-mr-1" />
                                                        {order.item_names}
                                                    </p>
                                                )}
                                                {order.notes && (
                                                    <p className="hqb-text-xs hqb-text-gray-400">Notes: {order.notes}</p>
                                                )}
                                            </div>
                                            <div className="hqb-text-right">
                                                <p className="hqb-text-lg hqb-font-bold hqb-text-primary-600">
                                                    ${order.total_amount}
                                                </p>
                                                <p className="hqb-text-xs hqb-text-gray-500">
                                                    {order.item_count || 0} hqb-items
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Messages Tab */}
                {activeTab === 'messages' && (
                    <div>
                        <h3 className="hqb-text-lg hqb-font-semibold hqb-mb-3">{t("留言 / Messages")}</h3>
                        <form onSubmit={handleSendMessage} className="hqb-card hqb-mb-6 hqb-space-y-4">
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-mb-1">{t("主题 Subject")}</label>
                                <input
                                    type="text"
                                    value={msgForm.subject}
                                    onChange={(e) => setMsgForm({ ...msgForm, subject: e.target.value })}
                                    className="hqb-input-field"
                                    placeholder="例如：请求额外的毛巾"
                                    maxLength={200}
                                />
                            </div>
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-mb-1">{t("内容 Content")}</label>
                                <textarea
                                    value={msgForm.content}
                                    onChange={(e) => setMsgForm({ ...msgForm, content: e.target.value })}
                                    className="hqb-input-field"
                                    rows={4}
                                    placeholder={t('请描述您的需求，酒店工作人员会尽快回复')}
                                />
                            </div>
                            <button type="submit" disabled={msgSending} className="hqb-btn-primary hqb-disabled:opacity-50">
                                {msgSending ? '发送中...' : '发送消息'}
                            </button>
                        </form>

                        <h4 className="hqb-text-md hqb-font-semibold hqb-mb-3">我的留言</h4>
                        {messages.length === 0 ? (
                            <div className="hqb-card hqb-text-center hqb-py-8 hqb-text-gray-500">暂无留言</div>
                        ) : (
                            <div className="hqb-space-y-3">
                                {messages.map((msg) => (
                                    <div key={msg.id} className="hqb-card">
                                        <div className="hqb-flex hqb-justify-between hqb-items-start">
                                            <h5 className="hqb-font-semibold">{msg.subject}</h5>
                                            <span className="hqb-text-xs hqb-text-gray-400">
                                                {new Date(msg.created_at).toLocaleString()}
                                            </span>
                                        </div>
                                        <p className="hqb-text-sm hqb-text-gray-600 hqb-mt-2 hqb-whitespace-pre-wrap">{msg.content}</p>
                                        <span className={`hqb-inline-block hqb-mt-2 hqb-text-xs hqb-px-2 hqb-py-0.5 hqb-rounded-full ${
                                            msg.is_read ? 'hqb-bg-green-100 hqb-text-green-800' : 'hqb-bg-yellow-100 hqb-text-yellow-800'
                                        }`}>
                                            {msg.is_read ? '已读' : '待处理'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Edit Profile Modal */}
            {showEditModal && (
                <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-overflow-y-auto hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
                    <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-md hqb-w-full">
                        <div className="hqb-flex hqb-items-center hqb-justify-between hqb-p-4 hqb-border-b hqb-border-gray-200">
                            <h2 className="hqb-text-lg hqb-font-bold hqb-text-gray-900">{t("Edit Profile")}</h2>
                            <button
                                onClick={() => setShowEditModal(false)}
                                className="hqb-p-1 hover:hqb-bg-gray-100 hqb-rounded-lg hqb-transition-colors"
                            >
                                <FaTimes className="hqb-h-5 hqb-w-5 hqb-text-gray-500" />
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit} className="hqb-p-6 hqb-space-y-4">
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    First Name <span className="hqb-text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="first_name"
                                    value={editForm.first_name}
                                    onChange={handleEditChange}
                                    className="hqb-input-field"
                                    required
                                />
                            </div>

                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Last Name <span className="hqb-text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="last_name"
                                    value={editForm.last_name}
                                    onChange={handleEditChange}
                                    className="hqb-input-field"
                                    required
                                />
                            </div>

                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Phone <span className="hqb-text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={editForm.phone}
                                    onChange={handleEditChange}
                                    className="hqb-input-field"
                                    placeholder="13800138000"
                                    required
                                />
                            </div>

                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Address
                                </label>
                                <input
                                    type="text"
                                    name="address"
                                    value={editForm.address}
                                    onChange={handleEditChange}
                                    className="hqb-input-field"
                                    placeholder="123 Main Street"
                                />
                            </div>

                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    City
                                </label>
                                <input
                                    type="text"
                                    name="city"
                                    value={editForm.city}
                                    onChange={handleEditChange}
                                    className="hqb-input-field"
                                    placeholder="上海"
                                />
                            </div>

                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Country
                                </label>
                                <input
                                    type="text"
                                    name="country"
                                    value={editForm.country}
                                    onChange={handleEditChange}
                                    className="hqb-input-field"
                                    placeholder="中国"
                                />
                            </div>

                            <div className="hqb-flex hqb-justify-end hqb-gap-3 hqb-pt-4 hqb-border-t hqb-border-gray-200">
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    className="hqb-btn-secondary"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={editLoading}
                                    className="hqb-btn-primary"
                                >
                                    {editLoading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Change Password Modal */}
            {showPwdModal && (
                <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-overflow-y-auto hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
                    <div className="hqb-w-full hqb-max-w-md hqb-rounded-xl hqb-bg-white hqb-p-6">
                        <div className="hqb-flex hqb-justify-between hqb-items-center hqb-mb-4">
                            <h2 className="hqb-text-lg hqb-font-bold hqb-text-gray-900">{t("Change Password")}</h2>
                            <button onClick={() => setShowPwdModal(false)} className="hqb-text-gray-400 hover:hqb-text-gray-600">
                                <FaTimes />
                            </button>
                        </div>
                        <form onSubmit={handleChangePassword} className="hqb-space-y-4">
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-mb-1">{t("Current Password")}</label>
                                <input
                                    type="password"
                                    className="hqb-input-field"
                                    value={pwdForm.currentPassword}
                                    onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-mb-1">{t("New Password")}</label>
                                <input
                                    type="password"
                                    className="hqb-input-field"
                                    value={pwdForm.newPassword}
                                    onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                                    placeholder="至少 8 位，含大小写、数字和特殊字符"
                                    required
                                />
                            </div>
                            <button type="submit" disabled={pwdLoading} className="hqb-btn-primary hqb-w-full hqb-disabled:opacity-50">
                                {pwdLoading ? 'Saving...' : t('Change Password')}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GuestDashboardPage;
