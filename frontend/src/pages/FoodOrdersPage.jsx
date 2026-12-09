import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaEye, FaEdit, FaTrash, FaSearch, FaFilter } from 'react-icons/fa';
import foodService from '../services/foodService';
import { useI18n } from '../i18n';

const FoodOrdersPage = () => {
    const { t } = useI18n();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [filterStatus, setFilterStatus] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const statusOptions = [
        { value: 'pending', label: t('Pending'), color: 'hqb-bg-yellow-100 hqb-text-yellow-800' },
        { value: 'preparing', label: 'Preparing', color: 'hqb-bg-blue-100 hqb-text-blue-800' },
        { value: 'ready', label: 'Ready', color: 'hqb-bg-green-100 hqb-text-green-800' },
        { value: 'delivered', label: 'Delivered', color: 'hqb-bg-purple-100 hqb-text-purple-800' },
        { value: 'cancelled', label: t('Cancelled'), color: 'hqb-bg-red-100 hqb-text-red-800' }
    ];

    useEffect(() => {
        fetchOrders();
    }, [filterStatus]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const filters = { status: filterStatus || undefined };
            const res = await foodService.getOrders(filters);
            if (res.success) setOrders(res.data || []);
        } catch (error) {
            toast.error(t('Failed to load orders'));
        } finally {
            setLoading(false);
        }
    };

    const handleViewOrder = async (id) => {
        try {
            const res = await foodService.getOrder(id);
            if (res.success) {
                setSelectedOrder(res.data);
                setShowDetailModal(true);
            }
        } catch (error) {
            toast.error(t('Failed to load order details'));
        }
    };

    const handleUpdateStatus = async (id, status) => {
        try {
            const res = await foodService.updateOrder(id, { status });
            if (res.success) {
                toast.success(t('Order status updated'));
                fetchOrders();
            }
        } catch (error) {
            toast.error(t('Failed to update status'));
        }
    };

    const handleCancelOrder = async (id) => {
        if (!window.confirm('Cancel this order?')) return;
        try {
            const res = await foodService.deleteOrder(id);
            if (res.success) {
                toast.success(t('Order cancelled'));
                fetchOrders();
            }
        } catch (error) {
            toast.error(t('Failed to cancel order'));
        }
    };

    const getStatusBadge = (status) => {
        const option = statusOptions.find(s => s.value === status);
        return option ? <span className={`hqb-px-2 hqb-py-1 hqb-text-xs hqb-font-medium hqb-rounded-full ${option.color}`}>{option.label}</span> : status;
    };

    const filteredOrders = orders.filter(order => {
        const matchSearch = order.guest_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           order.reservation_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           order.id?.toString().includes(searchTerm);
        return matchSearch;
    });

    if (loading) {
        return <div className="hqb-text-center hqb-py-12">{t("Loading orders...")}</div>;
    }

    return (
        <div>
            <div className="hqb-flex hqb-justify-between hqb-items-center hqb-mb-6">
                <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{t('food.orders.title')}</h1>
                <button onClick={fetchOrders} className="hqb-btn-secondary">{t("Refresh")}</button>
            </div>

            {/* Filters */}
            <div className="hqb-card hqb-mb-6">
                <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-gap-4">
                    <div className="hqb-flex-1 hqb-relative">
                        <FaSearch className="hqb-absolute hqb-left-3 hqb-top-1/2 hqb-transform hqb--translate-y-1/2 hqb-text-gray-400" />
                        <input
                            type="text"
                            placeholder={t('Search by guest name or order ID...')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="hqb-input-field hqb-pl-10"
                        />
                    </div>
                    <div className="sm:hqb-w-48">
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="hqb-input-field"
                        >
                            <option value="">{t("All Status")}</option>
                            {statusOptions.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Orders Table */}
            <div className="hqb-card hqb-overflow-x-auto">
                <table className="hqb-w-full">
                    <thead>
                        <tr className="hqb-border-b hqb-border-gray-200">
                            <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Order #")}</th>
                            <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Guest")}</th>
                            <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Room")}</th>
                            <th className="hqb-text-right hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Total")}</th>
                            <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Status")}</th>
                            <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Date")}</th>
                            <th className="hqb-text-center hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Actions")}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.map(order => (
                            <tr key={order.id} className="hqb-border-b hqb-border-gray-100 hover:hqb-bg-gray-50 hqb-transition">
                                <td className="hqb-py-3 hqb-px-4 hqb-font-medium">#{order.id}</td>
                                <td className="hqb-py-3 hqb-px-4">{order.guest_name}</td>
                                <td className="hqb-py-3 hqb-px-4">{order.room_number || '-'}</td>
                                <td className="hqb-py-3 hqb-px-4 hqb-text-right hqb-font-bold hqb-text-primary-600">${order.total_amount}</td>
                                <td className="hqb-py-3 hqb-px-4">{getStatusBadge(order.status)}</td>
                                <td className="hqb-py-3 hqb-px-4 hqb-text-sm hqb-text-gray-500">{new Date(order.order_date).toLocaleDateString()}</td>
                                <td className="hqb-py-3 hqb-px-4">
                                    <div className="hqb-flex hqb-items-center hqb-justify-center hqb-gap-2">
                                        <button onClick={() => handleViewOrder(order.id)} className="hqb-p-1.5 hqb-text-blue-600 hover:hqb-bg-blue-50 hqb-rounded" title={t('View')}>
                                            <FaEye />
                                        </button>
                                        <select
                                            value={order.status}
                                            onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                                            className="hqb-text-xs hqb-border hqb-border-gray-300 hqb-rounded hqb-px-2 hqb-py-1 hqb-bg-white"
                                        >
                                            {statusOptions.map(s => (
                                                <option key={s.value} value={s.value}>{s.label}</option>
                                            ))}
                                        </select>
                                        {order.status !== 'cancelled' && order.status !== 'delivered' && (
                                            <button onClick={() => handleCancelOrder(order.id)} className="hqb-p-1.5 hqb-text-red-600 hover:hqb-bg-red-50 hqb-rounded" title={t('Cancel')}>
                                                <FaTrash />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredOrders.length === 0 && (
                            <tr><td colSpan="7" className="hqb-text-center hqb-py-8 hqb-text-gray-500">{t("No orders found")}</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Order Detail Modal */}
            {showDetailModal && selectedOrder && (
                <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
                    <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-md hqb-w-full hqb-max-h-[90vh] hqb-overflow-y-auto">
                        <div className="hqb-p-4 hqb-border-b hqb-border-gray-200 hqb-flex hqb-justify-between hqb-items-center hqb-sticky hqb-top-0 hqb-bg-white">
                            <h2 className="hqb-text-lg hqb-font-bold">Order #{selectedOrder.id}</h2>
                            <button onClick={() => { setShowDetailModal(false); setSelectedOrder(null); }} className="hqb-text-gray-500 hover:hqb-text-gray-700">×</button>
                        </div>
                        <div className="hqb-p-6 hqb-space-y-4">
                            <div className="hqb-grid hqb-grid-cols-2 hqb-gap-2 hqb-text-sm">
                                <div><span className="hqb-text-gray-500">{t("Guest:")}</span> {selectedOrder.guest_name}</div>
                                <div><span className="hqb-text-gray-500">{t("Room:")}</span> {selectedOrder.room_number || '-'}</div>
                                <div><span className="hqb-text-gray-500">{t("Status:")}</span> {getStatusBadge(selectedOrder.status)}</div>
                                <div><span className="hqb-text-gray-500">{t("Date:")}</span> {new Date(selectedOrder.order_date).toLocaleString()}</div>
                                <div className="hqb-col-span-2"><span className="hqb-text-gray-500">{t("Notes:")}</span> {selectedOrder.notes || '-'}</div>
                            </div>
                            <div className="hqb-border-t hqb-border-gray-200 hqb-pt-4">
                                <h3 className="hqb-font-semibold hqb-mb-2">{t("Items")}</h3>
                                {selectedOrder.items && selectedOrder.items.length > 0 ? (
                                    <div className="hqb-space-y-2">
                                        {selectedOrder.items.map((item, idx) => (
                                            <div key={idx} className="hqb-flex hqb-justify-between hqb-text-sm hqb-border-b hqb-border-gray-100 hqb-pb-1">
                                                <span>{item.item_name} × {item.quantity}</span>
                                                <span>${item.subtotal}</span>
                                            </div>
                                        ))}
                                        <div className="hqb-flex hqb-justify-between hqb-font-bold hqb-text-primary-600 hqb-pt-2">
                                            <span>{t("Total")}</span>
                                            <span>${selectedOrder.total_amount}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="hqb-text-gray-500">{t("No items")}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FoodOrdersPage;
