import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { 
  FaCreditCard, 
  FaSearch, 
  FaPlus, 
  FaUndo,
  FaMoneyBillWave,
  FaCalendar,
  FaUser,
  FaBed
} from 'react-icons/fa';
import paymentService from '../services/paymentService';
import PaymentForm from '../components/payments/PaymentForm';
import RefundModal from '../components/payments/RefundModal';
import { useI18n } from '../i18n';

const PaymentsPage = () => {
    const { t } = useI18n();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedReservationId, setSelectedReservationId] = useState(null);
  const [selectedGuestId, setSelectedGuestId] = useState(null);
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [refundPayment, setRefundPayment] = useState(null);

  useEffect(() => {
    fetchPayments();
  }, [filterStatus]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await paymentService.getPayments(1, 50, filterStatus);
      setPayments(response.data || []);
    } catch (error) {
      toast.error(t('Failed to load payments'));
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Open Refund Modal
  const openRefundModal = (payment) => {
    setRefundPayment(payment);
    setRefundModalOpen(true);
  };

  // ✅ Close Refund Modal
  const closeRefundModal = () => {
    setRefundModalOpen(false);
    setRefundPayment(null);
  };

  // ✅ Confirm Refund
  const confirmRefund = async (reason) => {
    if (!refundPayment) return;
    
    
    try {
      const response = await paymentService.refundPayment(refundPayment.id, reason);
      
      if (response && response.success) {
        toast.success(t('✅ Payment refunded successfully!'));
        closeRefundModal();
        await fetchPayments();
      } else {
        toast.error(response?.message || 'Failed to refund payment');
      }
    } catch (error) {
      console.error('❌ Refund error:', error);
      toast.error(error.message || 'Failed to refund payment');
    }
  };

  const getPaymentStatusColor = (status) => {
    const colors = {
      completed: 'hqb-bg-green-100 hqb-text-green-800',
      pending: 'hqb-bg-yellow-100 hqb-text-yellow-800',
      failed: 'hqb-bg-red-100 hqb-text-red-800',
      refunded: 'hqb-bg-gray-100 hqb-text-gray-800'
    };
    return colors[status] || 'hqb-bg-gray-100 hqb-text-gray-800';
  };

  const getPaymentMethodIcon = (method) => {
    const icons = {
      cash: '💰',
      credit_card: '💳',
      debit_card: '💳',
      bank_transfer: '🏦',
      mobile_money: '📱',
      other: '💵'
    };
    return icons[method] || '💵';
  };

  // Filter payments by search
  const filteredPayments = payments.filter(payment => {
    const matchSearch = 
      `${payment.first_name} ${payment.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
      payment.reservation_number?.toLowerCase().includes(search.toLowerCase()) ||
      payment.reference_number?.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  // Stats
  const stats = {
    total: payments.length,
    completed: payments.filter(p => p.status === 'completed').length,
    pending: payments.filter(p => p.status === 'pending').length,
    refunded: payments.filter(p => p.status === 'refunded').length
  };

  return (
    <div>
      {/* Header */}
      <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-justify-between hqb-items-start sm:hqb-items-center hqb-mb-6">
        <div>
          <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{t('payments.title')}</h1>
          <p className="hqb-text-gray-600 hqb-mt-1">{t("Manage all guest payments and transactions")}</p>
        </div>
        <button
          onClick={() => {
            setSelectedReservationId(null);
            setSelectedGuestId(null);
            setShowForm(true);
          }}
          className="hqb-mt-3 sm:hqb-mt-0 hqb-btn-primary hqb-flex hqb-items-center"
        >
          <FaPlus className="hqb-mr-2" />
          Record Payment
        </button>
      </div>

      {/* Stats Cards */}
      <div className="hqb-grid hqb-grid-cols-2 sm:hqb-grid-cols-4 hqb-gap-4 hqb-mb-6">
        <div className="hqb-card hqb-bg-white">
          <div className="hqb-flex hqb-items-center hqb-justify-between">
            <div>
              <p className="hqb-text-sm hqb-text-gray-600">{t("Total Payments")}</p>
              <p className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{stats.total}</p>
            </div>
            <div className="hqb-p-3 hqb-bg-gray-100 hqb-rounded-lg">
              <FaCreditCard className="hqb-h-5 hqb-w-5 hqb-text-gray-600" />
            </div>
          </div>
        </div>
        <div className="hqb-card hqb-bg-white">
          <div className="hqb-flex hqb-items-center hqb-justify-between">
            <div>
              <p className="hqb-text-sm hqb-text-gray-600">{t("Completed")}</p>
              <p className="hqb-text-2xl hqb-font-bold hqb-text-green-600">{stats.completed}</p>
            </div>
            <div className="hqb-p-3 hqb-bg-green-100 hqb-rounded-lg">
              <FaMoneyBillWave className="hqb-h-5 hqb-w-5 hqb-text-green-600" />
            </div>
          </div>
        </div>
        <div className="hqb-card hqb-bg-white">
          <div className="hqb-flex hqb-items-center hqb-justify-between">
            <div>
              <p className="hqb-text-sm hqb-text-gray-600">{t("Pending")}</p>
              <p className="hqb-text-2xl hqb-font-bold hqb-text-yellow-600">{stats.pending}</p>
            </div>
            <div className="hqb-p-3 hqb-bg-yellow-100 hqb-rounded-lg">
              <FaCalendar className="hqb-h-5 hqb-w-5 hqb-text-yellow-600" />
            </div>
          </div>
        </div>
        <div className="hqb-card hqb-bg-white">
          <div className="hqb-flex hqb-items-center hqb-justify-between">
            <div>
              <p className="hqb-text-sm hqb-text-gray-600">{t("Refunded")}</p>
              <p className="hqb-text-2xl hqb-font-bold hqb-text-gray-600">{stats.refunded}</p>
            </div>
            <div className="hqb-p-3 hqb-bg-gray-100 hqb-rounded-lg">
              <FaUndo className="hqb-h-5 hqb-w-5 hqb-text-gray-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="hqb-card hqb-mb-6">
        <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-gap-4">
          <div className="hqb-flex-1 hqb-relative">
            <FaSearch className="hqb-absolute hqb-left-3 hqb-top-1/2 hqb-transform hqb--translate-y-1/2 hqb-text-gray-400" />
            <input
              type="text"
              placeholder={t('Search by guest name, reservation #, or reference...')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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
              <option value="completed">{t("Completed")}</option>
              <option value="pending">{t("Pending")}</option>
              <option value="failed">{t("Failed")}</option>
              <option value="refunded">{t("Refunded")}</option>
            </select>
          </div>
          <button onClick={fetchPayments} className="hqb-btn-secondary">
            Refresh
          </button>
        </div>
      </div>

      {/* Payments List */}
      {loading ? (
        <div className="hqb-text-center hqb-py-12">
          <div className="hqb-animate-spin hqb-rounded-full hqb-h-10 hqb-w-10 hqb-border-b-2 hqb-border-primary-600 hqb-mx-auto"></div>
          <p className="hqb-mt-3 hqb-text-gray-600">{t("Loading payments...")}</p>
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="hqb-card hqb-text-center hqb-py-12">
          <FaCreditCard className="hqb-h-16 hqb-w-16 hqb-text-gray-300 hqb-mx-auto hqb-mb-4" />
          <p className="hqb-text-gray-500 hqb-text-lg">{t("No payments found")}</p>
          <p className="hqb-text-gray-400 hqb-text-sm">{t("Record your first payment")}</p>
        </div>
      ) : (
        <div className="hqb-space-y-3">
          {filteredPayments.map((payment) => (
            <div key={payment.id} className="hqb-card hover:hqb-shadow-lg hqb-transition-shadow">
              <div className="hqb-flex hqb-flex-col md:hqb-flex-row md:hqb-items-center hqb-justify-between hqb-gap-4">
                {/* Payment Info */}
                <div className="hqb-flex hqb-items-start hqb-space-x-4">
                  <div className="hqb-text-2xl">
                    {getPaymentMethodIcon(payment.payment_method)}
                  </div>
                  <div>
                    <div className="hqb-flex hqb-items-center hqb-gap-2 hqb-flex-wrap">
                      <h3 className="hqb-font-semibold hqb-text-gray-900">
                        {payment.first_name} {payment.last_name}
                      </h3>
                      <span className={`hqb-px-2 hqb-py-0.5 hqb-text-xs hqb-font-medium hqb-rounded-full ${getPaymentStatusColor(payment.status)}`}>
                        {payment.status || t('Completed')}
                      </span>
                    </div>
                    <div className="hqb-flex hqb-flex-wrap hqb-items-center hqb-gap-3 hqb-text-sm hqb-text-gray-600 hqb-mt-1">
                      <span className="hqb-flex hqb-items-center hqb-gap-1">
                        <FaCreditCard className="hqb-h-3 hqb-w-3" />
                        Reservation #{payment.reservation_number}
                      </span>
                      <span>•</span>
                      <span className="hqb-flex hqb-items-center hqb-gap-1 hqb-capitalize">
                        {payment.payment_method?.replace('_', ' ')}
                      </span>
                      {payment.reference_number && (
                        <>
                          <span>•</span>
                          <span className="hqb-text-xs hqb-text-gray-400">
                            Ref: {payment.reference_number}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="hqb-text-xs hqb-text-gray-400 hqb-mt-1">
                      <FaCalendar className="hqb-inline hqb-h-3 hqb-w-3 hqb-mr-1" />
                      {new Date(payment.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Amount & Actions */}
                <div className="hqb-flex hqb-items-center hqb-gap-4">
                  <div className="hqb-text-right">
                    <p className="hqb-text-lg hqb-font-bold hqb-text-primary-600">
                      ${payment.amount}
                    </p>
                    <p className="hqb-text-xs hqb-text-gray-500">
                      {payment.currency || 'USD'}
                    </p>
                  </div>

                  {/* ✅ REFUND BUTTON - OPENS MODAL */}
                  {payment.status === 'completed' && (
                    <button
                      onClick={() => openRefundModal(payment)}
                      className="hqb-p-2 hqb-text-orange-600 hover:hqb-bg-orange-50 hqb-rounded-lg hqb-transition-colors"
                      title={t('Refund this payment')}
                    >
                      <FaUndo className="hqb-h-4 hqb-w-4" />
                    </button>
                  )}
                  
                  {payment.status === 'refunded' && (
                    <span className="hqb-text-xs hqb-text-gray-400 hqb-font-medium">{t("Refunded")}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Payment Form Modal */}
      {showForm && (
        <PaymentForm
          reservationId={selectedReservationId}
          guestId={selectedGuestId}
          onClose={() => {
            setShowForm(false);
            setSelectedReservationId(null);
            setSelectedGuestId(null);
          }}
          onSuccess={() => {
            setShowForm(false);
            setSelectedReservationId(null);
            setSelectedGuestId(null);
            fetchPayments();
          }}
        />
      )}

      {/* ✅ REFUND MODAL */}
      <RefundModal
        isOpen={refundModalOpen}
        onClose={closeRefundModal}
        onConfirm={confirmRefund}
        payment={refundPayment}
      />
    </div>
  );
};

export default PaymentsPage;
