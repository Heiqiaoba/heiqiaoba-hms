import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaTimes, FaFileInvoice, FaMoneyBillWave, FaCalendar } from 'react-icons/fa';
import invoiceService from '../../services/invoiceService';
import reservationService from '../../services/reservationService';
import { useI18n } from '../../i18n';

const InvoiceForm = ({ invoice, onClose, onSuccess }) => {
    const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [reservations, setReservations] = useState([]);
  const [formData, setFormData] = useState({
    reservation_id: '',
    invoice_date: new Date().toISOString().split('T')[0],
    due_date: '',
    subtotal: 0,
    tax: 0,
    discount: 0,
    total: 0,
    notes: ''
  });

  useEffect(() => {
    fetchReservations();
    if (invoice) {
      setFormData({
        reservation_id: invoice.reservation_id || '',
        invoice_date: invoice.invoice_date || new Date().toISOString().split('T')[0],
        due_date: invoice.due_date || '',
        subtotal: invoice.subtotal || 0,
        tax: invoice.tax || 0,
        discount: invoice.discount || 0,
        total: invoice.total || 0,
        notes: invoice.notes || ''
      });
    }
  }, [invoice]);

  const fetchReservations = async () => {
    try {
      const response = await reservationService.getReservations(1, 100);
      setReservations(response.data || []);
    } catch (error) {
      console.error('Error fetching reservations:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleReservationSelect = async (e) => {
    const reservationId = e.target.value;
    setFormData(prev => ({ ...prev, reservation_id: reservationId }));
    
    if (reservationId) {
      try {
        const response = await reservationService.getReservation(reservationId);
        const res = response.data;
        // Auto-calculate invoice from reservation
        setFormData(prev => ({
          ...prev,
          subtotal: res.total_amount || 0,
          tax: res.tax || 0,
          total: res.total_amount || 0
        }));
      } catch (error) {
        console.error('Error fetching reservation details:', error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.reservation_id) {
      toast.error(t('Please select a reservation'));
      return;
    }

    setLoading(true);
    try {
      const data = {
        ...formData,
        subtotal: parseFloat(formData.subtotal),
        tax: parseFloat(formData.tax),
        discount: parseFloat(formData.discount),
        total: parseFloat(formData.total)
      };

      if (invoice) {
        await invoiceService.updateInvoice(invoice.id, data);
        toast.success(t('Invoice updated successfully'));
      } else {
        await invoiceService.createInvoice(data);
        toast.success(t('Invoice created successfully'));
      }
      onSuccess();
    } catch (error) {
      toast.error(error.message || 'Failed to save invoice');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-overflow-y-auto hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
      <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-md hqb-w-full hqb-max-h-[90vh] hqb-overflow-y-auto">
        <div className="hqb-sticky hqb-top-0 hqb-bg-white hqb-border-b hqb-border-gray-200 hqb-px-6 hqb-py-4 hqb-flex hqb-justify-between hqb-items-center">
          <h2 className="hqb-text-xl hqb-font-bold hqb-text-gray-900 hqb-flex hqb-items-center hqb-gap-2">
            <FaFileInvoice className="hqb-text-primary-600" />
            {invoice ? 'Edit Invoice' : 'Generate Invoice'}
          </h2>
          <button onClick={onClose} className="hqb-p-2 hover:hqb-bg-gray-100 hqb-rounded-lg hqb-transition-colors">
            <FaTimes className="hqb-h-5 hqb-w-5 hqb-text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="hqb-p-6 hqb-space-y-4">
          {/* Reservation Selection */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
              Reservation <span className="hqb-text-red-500">*</span>
            </label>
            <select
              name="reservation_id"
              value={formData.reservation_id}
              onChange={handleReservationSelect}
              className="hqb-input-field"
              required
            >
              <option value="">{t("Select Reservation")}</option>
              {reservations.map((res) => (
                <option key={res.id} value={res.id}>
                  #{res.reservation_number} - {res.first_name} {res.last_name} - Room {res.room_number}
                </option>
              ))}
            </select>
          </div>

          <div className="hqb-grid hqb-grid-cols-2 hqb-gap-4">
            <div>
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                Invoice Date
              </label>
              <input
                type="date"
                name="invoice_date"
                value={formData.invoice_date}
                onChange={handleChange}
                className="hqb-input-field"
              />
            </div>
            <div>
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                Due Date
              </label>
              <input
                type="date"
                name="due_date"
                value={formData.due_date}
                onChange={handleChange}
                className="hqb-input-field"
              />
            </div>
          </div>

          <div className="hqb-bg-gray-50 hqb-rounded-lg hqb-p-4 hqb-space-y-3">
            <h3 className="hqb-text-sm hqb-font-semibold hqb-text-gray-700">{t("Amount Details")}</h3>
            
            <div>
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                Subtotal
              </label>
              <input
                type="number"
                name="subtotal"
                value={formData.subtotal}
                onChange={handleChange}
                className="hqb-input-field"
                step="0.01"
                min="0"
              />
            </div>

            <div>
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                Tax
              </label>
              <input
                type="number"
                name="tax"
                value={formData.tax}
                onChange={handleChange}
                className="hqb-input-field"
                step="0.01"
                min="0"
              />
            </div>

            <div>
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                Discount
              </label>
              <input
                type="number"
                name="discount"
                value={formData.discount}
                onChange={handleChange}
                className="hqb-input-field"
                step="0.01"
                min="0"
              />
            </div>

            <div className="hqb-border-t hqb-border-gray-200 hqb-pt-3">
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                Total Amount
              </label>
              <input
                type="number"
                name="total"
                value={formData.total}
                onChange={handleChange}
                className="hqb-input-field hqb-font-bold hqb-text-primary-600"
                step="0.01"
                min="0"
              />
            </div>
          </div>

          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="2"
              className="hqb-input-field"
              placeholder={t('Invoice notes...')}
            />
          </div>

          <div className="hqb-flex hqb-justify-end hqb-gap-3 hqb-border-t hqb-border-gray-200 hqb-pt-4">
            <button type="button" onClick={onClose} className="hqb-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="hqb-btn-primary">
              {loading ? 'Generating...' : (invoice ? 'Update Invoice' : 'Generate Invoice')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InvoiceForm;
