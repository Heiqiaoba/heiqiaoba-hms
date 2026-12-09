import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaTimes, FaCreditCard, FaMoneyBillWave, FaUniversity, FaMobileAlt, FaSync } from 'react-icons/fa';
import paymentService from '../../services/paymentService';
import reservationService from '../../services/reservationService';
import { useI18n } from '../../i18n';

const PaymentForm = ({ reservationId, guestId, onClose, onSuccess }) => {
    const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingReservations, setLoadingReservations] = useState(false);
  const [reservations, setReservations] = useState([]);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [guestName, setGuestName] = useState('');
  const [formData, setFormData] = useState({
    reservation_id: reservationId || '',
    guest_id: guestId || '',
    amount: '',
    currency: 'USD',
    payment_method: 'cash',
    reference_number: '',
    status: 'completed',
    notes: ''
  });

  useEffect(() => {
    fetchReservations();
    if (reservationId) {
      loadReservationDetails(reservationId);
    }
  }, [reservationId]);

  // ✅ Fetch reservations with loading state - INCLUDES PENDING
  const fetchReservations = async () => {
    setLoadingReservations(true);
    try {
      const response = await reservationService.getReservations(1, 100);
      
      // ✅ FIX: Include pending, confirmed, and checked_in
      const allReservations = (response.data || []).filter(r => 
        r.reservation_status === 'pending' || 
        r.reservation_status === 'confirmed' || 
        r.reservation_status === 'checked_in'
      );
      
      setReservations(allReservations);
      
      if (allReservations.length === 0) {
        toast.info('No reservations found. Please create a reservation first.');
      }
    } catch (error) {
      console.error('Error fetching reservations:', error);
      toast.error(t('Failed to load reservations'));
    } finally {
      setLoadingReservations(false);
      setLoadingData(false);
    }
  };

  // ✅ Refresh reservations (called by button)
  const refreshReservations = () => {
    toast.promise(fetchReservations(), {
      loading: 'Refreshing reservations...',
      success: 'Reservations refreshed!',
      error: 'Failed to refresh reservations'
    });
  };

  const loadReservationDetails = async (id) => {
    try {
      const response = await reservationService.getReservation(id);
      if (response.success) {
        const res = response.data;
        setSelectedReservation(res);
        setGuestName(`${res.first_name} ${res.last_name}`);
        setFormData(prev => ({
          ...prev,
          reservation_id: res.id,
          guest_id: res.guest_id,
          amount: res.balance?.toString() || res.total_amount?.toString() || ''
        }));
      }
    } catch (error) {
      console.error('Error loading reservation:', error);
    }
  };

  const handleReservationChange = async (e) => {
    const id = e.target.value;
    
    if (!id) {
      setSelectedReservation(null);
      setGuestName('');
      setFormData(prev => ({ ...prev, reservation_id: '', guest_id: '', amount: '' }));
      return;
    }

    setFormData(prev => ({ ...prev, reservation_id: id }));
    
    try {
      const response = await reservationService.getReservation(id);
      if (response.success) {
        const res = response.data;
        setSelectedReservation(res);
        setGuestName(`${res.first_name} ${res.last_name}`);
        setFormData(prev => ({
          ...prev,
          guest_id: res.guest_id,
          amount: res.balance?.toString() || res.total_amount?.toString() || ''
        }));
      }
    } catch (error) {
      console.error('Error loading reservation:', error);
      toast.error(t('Failed to load reservation details'));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.reservation_id) {
      toast.error(t('Please select a reservation'));
      return;
    }

    if (!formData.guest_id) {
      toast.error(t('Guest information is missing. Please select a reservation first.'));
      return;
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      toast.error(t('Please enter a valid amount'));
      return;
    }

    if (!formData.payment_method) {
      toast.error(t('Please select a payment method'));
      return;
    }

    setLoading(true);
    try {
      const paymentData = {
        ...formData,
        amount: parseFloat(formData.amount),
        reservation_id: parseInt(formData.reservation_id),
        guest_id: parseInt(formData.guest_id)
      };

      
      await paymentService.createPayment(paymentData);
      toast.success(t('Payment recorded successfully'));
      onSuccess();
    } catch (error) {
      console.error('❌ Payment error:', error);
      toast.error(error.message || 'Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-overflow-y-auto hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
        <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-md hqb-w-full hqb-p-8 hqb-text-center">
          <div className="hqb-animate-spin hqb-rounded-full hqb-h-10 hqb-w-10 hqb-border-b-2 hqb-border-primary-600 hqb-mx-auto"></div>
          <p className="hqb-mt-4 hqb-text-gray-600">{t("Loading reservations...")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-overflow-y-auto hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
      <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-md hqb-w-full hqb-max-h-[90vh] hqb-overflow-y-auto">
        {/* Header */}
        <div className="hqb-sticky hqb-top-0 hqb-bg-white hqb-border-b hqb-border-gray-200 hqb-px-6 hqb-py-4 hqb-flex hqb-justify-between hqb-items-center">
          <h2 className="hqb-text-xl hqb-font-bold hqb-text-gray-900 hqb-flex hqb-items-center hqb-gap-2">
            <FaCreditCard className="hqb-text-primary-600" />
            Record Payment
          </h2>
          <button onClick={onClose} className="hqb-p-2 hover:hqb-bg-gray-100 hqb-rounded-lg hqb-transition-colors">
            <FaTimes className="hqb-h-5 hqb-w-5 hqb-text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="hqb-p-6 hqb-space-y-4">
          {/* Reservation Selection with Refresh Button */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
              Reservation <span className="hqb-text-red-500">*</span>
            </label>
            <div className="hqb-flex hqb-gap-2">
              <select
                value={formData.reservation_id}
                onChange={handleReservationChange}
                className="hqb-input-field hqb-flex-1"
                required
              >
                <option value="">{t("Select Reservation")}</option>
                {reservations.map((res) => (
                  <option key={res.id} value={res.id}>
                    #{res.reservation_number} - {res.first_name} {res.last_name} 
                    {res.balance > 0 ? ` - Balance: $${res.balance}` : ' - Paid'}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={refreshReservations}
                disabled={loadingReservations}
                className="hqb-btn-secondary hqb-px-4 hqb-flex hqb-items-center hqb-gap-2 hqb-whitespace-nowrap"
                title={t('Refresh reservation list')}
              >
                <FaSync className={`${loadingReservations ? 'hqb-animate-spin' : ''}`} />
                <span className="hqb-hidden sm:hqb-inline">{t("Refresh")}</span>
              </button>
            </div>
            {reservations.length === 0 && (
              <div className="hqb-mt-1 hqb-text-xs hqb-text-yellow-600 hqb-flex hqb-items-center hqb-gap-2">
                <span>{t("No reservations found.")}</span>
                <button
                  type="button"
                  onClick={refreshReservations}
                  className="hqb-text-primary-600 hover:hqb-underline hqb-font-medium"
                >
                  Refresh list
                </button>
              </div>
            )}
          </div>

          {/* Guest Name */}
          {guestName && (
            <div className="hqb-bg-blue-50 hqb-rounded-lg hqb-p-3">
              <p className="hqb-text-sm hqb-text-gray-600">{t("Guest")}</p>
              <p className="hqb-font-medium hqb-text-gray-900">{guestName}</p>
            </div>
          )}

          {/* Reservation Info */}
          {selectedReservation && (
            <div className="hqb-bg-gray-50 hqb-rounded-lg hqb-p-3 hqb-space-y-1 hqb-text-sm">
              <div className="hqb-flex hqb-justify-between">
                <span className="hqb-text-gray-600">{t("Reservation")}</span>
                <span className="hqb-font-medium">#{selectedReservation.reservation_number}</span>
              </div>
              <div className="hqb-flex hqb-justify-between">
                <span className="hqb-text-gray-600">{t("Room")}</span>
                <span className="hqb-font-medium">Room {selectedReservation.room_number}</span>
              </div>
              <div className="hqb-flex hqb-justify-between">
                <span className="hqb-text-gray-600">{t("Check In")}</span>
                <span className="hqb-font-medium">{selectedReservation.check_in_date}</span>
              </div>
              <div className="hqb-flex hqb-justify-between">
                <span className="hqb-text-gray-600">{t("Check Out")}</span>
                <span className="hqb-font-medium">{selectedReservation.check_out_date}</span>
              </div>
              <div className="hqb-flex hqb-justify-between hqb-border-t hqb-border-gray-200 hqb-pt-2 hqb-mt-1">
                <span className="hqb-text-gray-600">{t("Total Amount")}</span>
                <span className="hqb-font-bold hqb-text-gray-900">${selectedReservation.total_amount}</span>
              </div>
              <div className="hqb-flex hqb-justify-between">
                <span className="hqb-text-gray-600">{t("Balance Due")}</span>
                <span className="hqb-font-bold hqb-text-primary-600">${selectedReservation.balance}</span>
              </div>
            </div>
          )}

          {/* Amount */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
              Amount <span className="hqb-text-red-500">*</span>
            </label>
            <div className="hqb-relative">
              <span className="hqb-absolute hqb-left-3 hqb-top-1/2 hqb-transform hqb--translate-y-1/2 hqb-text-gray-500 hqb-font-bold">$</span>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                className="hqb-input-field hqb-pl-7"
                placeholder="0.00"
                step="0.01"
                min="0.01"
                required
              />
            </div>
            {selectedReservation && selectedReservation.balance > 0 && (
              <p className="hqb-text-xs hqb-text-gray-500 hqb-mt-1">
                Balance: ${selectedReservation.balance}
              </p>
            )}
          </div>

          {/* Payment Method */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
              Payment Method <span className="hqb-text-red-500">*</span>
            </label>
            <div className="hqb-grid hqb-grid-cols-2 hqb-gap-2">
              {[
                { value: 'cash', label: t('Cash'), icon: FaMoneyBillWave },
                { value: 'credit_card', label: t('Credit Card'), icon: FaCreditCard },
                { value: 'debit_card', label: 'Debit Card', icon: FaCreditCard },
                { value: 'bank_transfer', label: t('Bank Transfer'), icon: FaUniversity },
                { value: 'mobile_money', label: 'Mobile Money', icon: FaMobileAlt },
                { value: 'other', label: t('Other'), icon: FaCreditCard }
              ].map((method) => (
                <button
                  key={method.value}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, payment_method: method.value }))}
                  className={`hqb-p-3 hqb-border-2 hqb-rounded-lg hqb-flex hqb-items-center hqb-gap-2 hqb-transition-all ${
                    formData.payment_method === method.value
                      ? 'hqb-border-primary-500 hqb-bg-primary-50 hqb-text-primary-700'
                      : 'hqb-border-gray-200 hover:hqb-border-gray-300 hqb-text-gray-600'
                  }`}
                >
                  <method.icon className="hqb-h-4 hqb-w-4" />
                  <span className="hqb-text-sm hqb-font-medium">{method.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Reference Number */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
              Reference Number
            </label>
            <input
              type="text"
              name="reference_number"
              value={formData.reference_number}
              onChange={handleChange}
              className="hqb-input-field"
              placeholder={t('Transaction reference / check number')}
            />
          </div>

          {/* Currency */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Currency")}</label>
            <select
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              className="hqb-input-field"
            >
              <option value="USD">{t("USD - US Dollar")}</option>
              <option value="EUR">{t("EUR - Euro")}</option>
              <option value="GBP">{t("GBP - British Pound")}</option>
              <option value="CNY">{t("CNY - 人民币 (¥)")}</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Status")}</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="hqb-input-field"
            >
              <option value="completed">{t("Completed")}</option>
              <option value="pending">{t("Pending")}</option>
              <option value="failed">{t("Failed")}</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Notes")}</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="2"
              className="hqb-input-field"
              placeholder={t('Additional notes about this payment...')}
            />
          </div>

          {/* Submit */}
          <div className="hqb-flex hqb-justify-end hqb-gap-3 hqb-border-t hqb-border-gray-200 hqb-pt-4">
            <button type="button" onClick={onClose} className="hqb-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="hqb-btn-primary">
              {loading ? 'Processing...' : 'Record Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentForm;
