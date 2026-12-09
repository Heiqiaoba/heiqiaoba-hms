import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaPlus, FaMinus, FaTrash, FaShoppingCart, FaUser, FaBed } from 'react-icons/fa';
import foodService from '../services/foodService';
import guestService from '../services/guestService';
import reservationService from '../services/reservationService';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';

const FoodOrderPage = () => {
    const { t } = useI18n();
    const { user } = useAuth();
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cart, setCart] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [guestSearch, setGuestSearch] = useState('');
    const [guestResults, setGuestResults] = useState([]);
    const [selectedGuest, setSelectedGuest] = useState(null);
    const [selectedReservation, setSelectedReservation] = useState(null);
    const [reservations, setReservations] = useState([]);
    const [showGuestSearch, setShowGuestSearch] = useState(false);
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const { isAuthenticated, user: authUser } = useAuth();
    const isGuest = authUser?.role === 'guest';

    useEffect(() => {
        fetchData();
        if (isGuest && authUser) {
            setSelectedGuest({ id: authUser.id, first_name: authUser.firstName, last_name: authUser.lastName, email: authUser.email });
            fetchGuestReservations(authUser.id);
        }
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [itemRes, catRes] = await Promise.all([
                foodService.getItems(),
                foodService.getCategories()
            ]);
            if (itemRes.success) setItems(itemRes.data || []);
            if (catRes.success) setCategories(catRes.data || []);
        } catch (error) {
            toast.error(t('Failed to load menu'));
        } finally {
            setLoading(false);
        }
    };

    const fetchGuestReservations = async (guestId) => {
        try {
            const res = await reservationService.getReservationsByGuest(guestId);
            if (res.success) setReservations(res.data || []);
        } catch (error) {
            console.error('Error fetching reservations:', error);
        }
    };

    const searchGuests = async (query) => {
        if (query.length < 2) { setGuestResults([]); return; }
        try {
            const res = await guestService.getGuests(1, 10, query);
            if (res.success) setGuestResults(res.data || []);
        } catch (error) {
            console.error('Error searching guests:', error);
        }
    };

    const handleGuestSelect = (guest) => {
        setSelectedGuest(guest);
        setGuestSearch('');
        setGuestResults([]);
        setShowGuestSearch(false);
        fetchGuestReservations(guest.id);
    };

    const addToCart = (item) => {
        setCart(prev => {
            const existing = prev.find(c => c.food_item_id === item.id);
            if (existing) {
                return prev.map(c => c.food_item_id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
            }
            return [...prev, { food_item_id: item.id, name: item.name, price: item.price, quantity: 1, unit_price: item.price }];
        });
        toast.success(`Added ${item.name} to cart`);
    };

    const updateQuantity = (id, delta) => {
        setCart(prev => prev.map(c => {
            if (c.food_item_id === id) {
                const newQty = c.quantity + delta;
                if (newQty <= 0) return null;
                return { ...c, quantity: newQty };
            }
            return c;
        }).filter(Boolean));
    };

    const removeFromCart = (id) => {
        setCart(prev => prev.filter(c => c.food_item_id !== id));
    };

    const clearCart = () => setCart([]);

    const totalAmount = cart.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);

    // ✅ UPDATED: Enhanced with debug logs
    const handleSubmitOrder = async () => {

        if (!selectedGuest) {
            toast.error(t('Please select a guest'));
            return;
        }
        if (cart.length === 0) {
            toast.error(t('Cart is empty'));
            return;
        }

        const orderData = {
            guest_id: selectedGuest.id,
            reservation_id: selectedReservation?.id || null,
            room_id: selectedReservation?.room_id || null,
            notes: notes || null,
            items: cart.map(item => ({
                food_item_id: item.food_item_id,
                quantity: item.quantity,
                unit_price: item.unit_price
            }))
        };


        setSubmitting(true);
        try {
            const res = await foodService.createOrder(orderData);
            
            if (res && res.success) {
                toast.success(t('✅ Order placed successfully!'));
                setCart([]);
                setNotes('');
                setSelectedReservation(null);
            } else {
                console.error('❌ Server returned error:', res);
                toast.error(res?.message || 'Failed to place order');
            }
        } catch (error) {
            console.error('❌ Error placing order:', error);
            console.error('❌ Error details:', error.response?.data || error.message);
            toast.error(error.response?.data?.message || error.message || 'Failed to place order');
        } finally {
            setSubmitting(false);
        }
    };

    const filteredItems = items.filter(item => {
        const matchSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.description?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchCategory = selectedCategory ? item.category_id === parseInt(selectedCategory) : true;
        return matchSearch && matchCategory && item.is_available;
    });

    if (loading) {
        return <div className="hqb-text-center hqb-py-12">{t("Loading menu...")}</div>;
    }

    return (
        <div className="hqb-grid hqb-grid-cols-1 lg:hqb-grid-cols-3 hqb-gap-6">
            {/* Menu Column */}
            <div className="lg:hqb-col-span-2">
                <div className="hqb-flex hqb-justify-between hqb-items-center hqb-mb-6">
                    <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{t('food.placeOrder.title')}</h1>
                </div>

                {/* Guest Selection */}
                {!isGuest && (
                    <div className="hqb-card hqb-mb-6">
                        <div className="hqb-flex hqb-items-center hqb-gap-2 hqb-mb-2">
                            <FaUser className="hqb-text-gray-400" />
                            <span className="hqb-font-medium">{t("Guest")}</span>
                            {selectedGuest && (
                                <span className="hqb-ml-auto hqb-text-sm hqb-text-primary-600">
                                    {selectedGuest.first_name} {selectedGuest.last_name}
                                    <button onClick={() => setSelectedGuest(null)} className="hqb-ml-2 hqb-text-red-500 hover:hqb-text-red-700">✕</button>
                                </span>
                            )}
                        </div>
                        {!selectedGuest && (
                            <div className="hqb-relative">
                                <input
                                    type="text"
                                    placeholder={t('Search guest by name or email...')}
                                    value={guestSearch}
                                    onChange={(e) => { setGuestSearch(e.target.value); searchGuests(e.target.value); }}
                                    onFocus={() => setShowGuestSearch(true)}
                                    className="hqb-input-field"
                                />
                                {showGuestSearch && guestResults.length > 0 && (
                                    <div className="hqb-absolute hqb-z-10 hqb-w-full hqb-mt-1 hqb-bg-white hqb-border hqb-border-gray-200 hqb-rounded-lg hqb-shadow-lg hqb-max-h-48 hqb-overflow-y-auto">
                                        {guestResults.map(g => (
                                            <div key={g.id} className="hqb-px-4 hqb-py-2 hover:hqb-bg-gray-50 hqb-cursor-pointer" onClick={() => handleGuestSelect(g)}>
                                                {g.first_name} {g.last_name} – {g.email}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                        {selectedGuest && (
                            <div className="hqb-mt-2">
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700">{t("Reservation (optional)")}</label>
                                <select
                                    value={selectedReservation?.id || ''}
                                    onChange={(e) => {
                                        const res = reservations.find(r => r.id === parseInt(e.target.value));
                                        setSelectedReservation(res || null);
                                    }}
                                    className="hqb-input-field hqb-mt-1"
                                >
                                    <option value="">{t("No reservation")}</option>
                                    {reservations.map(r => (
                                        <option key={r.id} value={r.id}>
                                            #{r.reservation_number} – {r.check_in_date} to {r.check_out_date}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>
                )}

                {/* Filters */}
                <div className="hqb-card hqb-mb-6">
                    <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-gap-4">
                        <div className="hqb-flex-1 hqb-relative">
                            <input
                                type="text"
                                placeholder={t('Search menu...')}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="hqb-input-field hqb-pl-10"
                            />
                            <span className="hqb-absolute hqb-left-3 hqb-top-1/2 hqb-transform hqb--translate-y-1/2 hqb-text-gray-400">🔍</span>
                        </div>
                        <div className="sm:hqb-w-48">
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="hqb-input-field"
                            >
                                <option value="">{t("All Categories")}</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Items Grid */}
                <div className="hqb-grid hqb-grid-cols-1 sm:hqb-grid-cols-2 hqb-gap-4">
                    {filteredItems.map(item => (
                        <div key={item.id} className="hqb-card hover:hqb-shadow-lg hqb-transition hqb-flex hqb-flex-col">
                            <div className="hqb-flex-1">
                                <h3 className="hqb-font-semibold hqb-text-gray-900">{item.name}</h3>
                                <p className="hqb-text-sm hqb-text-gray-500">{item.description || ''}</p>
                                <p className="hqb-text-sm hqb-text-gray-400 hqb-mt-1">{categories.find(c => c.id === item.category_id)?.name}</p>
                            </div>
                            <div className="hqb-flex hqb-justify-between hqb-items-center hqb-mt-3 hqb-pt-3 hqb-border-t hqb-border-gray-100">
                                <span className="hqb-font-bold hqb-text-primary-600">${item.price}</span>
                                <button
                                    onClick={() => addToCart(item)}
                                    className="hqb-btn-primary hqb-text-sm hqb-py-1 hqb-px-3 hqb-flex hqb-items-center hqb-gap-1"
                                >
                                    <FaPlus className="hqb-h-3 hqb-w-3" /> Add
                                </button>
                            </div>
                        </div>
                    ))}
                    {filteredItems.length === 0 && (
                        <div className="hqb-col-span-full hqb-text-center hqb-py-8 hqb-text-gray-500">{t("No items available")}</div>
                    )}
                </div>
            </div>

            {/* Cart Column */}
            <div className="lg:hqb-col-span-1">
                <div className="hqb-card hqb-sticky hqb-top-4">
                    <h2 className="hqb-text-lg hqb-font-bold hqb-flex hqb-items-center hqb-gap-2 hqb-mb-4">
                        <FaShoppingCart />{t("Cart")}<span className="hqb-text-sm hqb-font-normal hqb-text-gray-500">({cart.length} items)</span>
                    </h2>
                    {cart.length === 0 ? (
                        <p className="hqb-text-gray-500 hqb-text-center hqb-py-8">{t("Cart is empty")}</p>
                    ) : (
                        <>
                            <div className="hqb-space-y-3 hqb-max-h-96 hqb-overflow-y-auto">
                                {cart.map(item => (
                                    <div key={item.food_item_id} className="hqb-flex hqb-justify-between hqb-items-center hqb-border-b hqb-border-gray-100 hqb-pb-2">
                                        <div className="hqb-flex-1">
                                            <p className="hqb-font-medium hqb-text-sm">{item.name}</p>
                                            <p className="hqb-text-xs hqb-text-gray-500">${item.unit_price} × {item.quantity}</p>
                                        </div>
                                        <div className="hqb-flex hqb-items-center hqb-gap-1">
                                            <button onClick={() => updateQuantity(item.food_item_id, -1)} className="hqb-p-1 hqb-text-gray-500 hover:hqb-bg-gray-100 hqb-rounded">-</button>
                                            <span className="hqb-w-6 hqb-text-center hqb-text-sm hqb-font-medium">{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.food_item_id, 1)} className="hqb-p-1 hqb-text-gray-500 hover:hqb-bg-gray-100 hqb-rounded">+</button>
                                            <button onClick={() => removeFromCart(item.food_item_id)} className="hqb-p-1 hqb-text-red-500 hover:hqb-bg-red-50 hqb-rounded hqb-ml-1">
                                                <FaTrash className="hqb-h-3 hqb-w-3" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="hqb-border-t hqb-border-gray-200 hqb-pt-3 hqb-mt-3">
                                <div className="hqb-flex hqb-justify-between hqb-font-bold hqb-text-lg">
                                    <span>{t("Total")}</span>
                                    <span>${totalAmount.toFixed(2)}</span>
                                </div>
                                <button
                                    onClick={clearCart}
                                    className="hqb-text-sm hqb-text-red-500 hover:hqb-text-red-700 hqb-mt-1"
                                    disabled={cart.length === 0}
                                >
                                    Clear Cart
                                </button>
                            </div>
                            <div className="hqb-mt-4">
                                <textarea
                                    placeholder={t('Order notes...')}
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    className="hqb-input-field hqb-text-sm"
                                    rows="2"
                                />
                            </div>
                            <button
                                onClick={handleSubmitOrder}
                                disabled={submitting || cart.length === 0 || !selectedGuest}
                                className="hqb-btn-primary hqb-w-full hqb-mt-2 hqb-flex hqb-items-center hqb-justify-center hqb-gap-2"
                            >
                                {submitting ? 'Placing...' : 'Place Order'}
                            </button>
                            {!selectedGuest && !isGuest && (
                                <p className="hqb-text-xs hqb-text-red-500 hqb-mt-1 hqb-text-center">{t("Please select a guest")}</p>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FoodOrderPage;
