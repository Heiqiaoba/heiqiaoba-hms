import React, { useState } from 'react';
import { FaTimes, FaExclamationTriangle } from 'react-icons/fa';
import { useI18n } from '../../i18n';

const RefundModal = ({ isOpen, onClose, onConfirm, payment }) => {
    const { t } = useI18n();
  const [reason, setReason] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      alert(t('Please enter a refund reason'));
      return;
    }
    onConfirm(trimmedReason);
  };

  return (
    <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-overflow-y-auto hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
      <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-md hqb-w-full">
        {/* Header */}
        <div className="hqb-flex hqb-items-center hqb-justify-between hqb-p-4 hqb-border-b hqb-border-gray-200">
          <div className="hqb-flex hqb-items-center hqb-gap-2">
            <FaExclamationTriangle className="hqb-h-5 hqb-w-5 hqb-text-orange-500" />
            <h2 className="hqb-text-lg hqb-font-bold hqb-text-gray-900">{t("Refund Payment")}</h2>
          </div>
          <button onClick={onClose} className="hqb-p-1 hover:hqb-bg-gray-100 hqb-rounded-lg">
            <FaTimes className="hqb-h-5 hqb-w-5 hqb-text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="hqb-p-6 hqb-space-y-4">
          {/* Payment Info */}
          <div className="hqb-bg-gray-50 hqb-rounded-lg hqb-p-3 hqb-space-y-1 hqb-text-sm">
            <div className="hqb-flex hqb-justify-between">
              <span className="hqb-text-gray-600">{t("Amount")}</span>
              <span className="hqb-font-bold hqb-text-primary-600">
                ${parseFloat(payment?.amount || 0).toFixed(2)}
              </span>
            </div>
            <div className="hqb-flex hqb-justify-between">
              <span className="hqb-text-gray-600">{t("Guest")}</span>
              <span className="hqb-font-medium">{payment?.first_name} {payment?.last_name}</span>
            </div>
            <div className="hqb-flex hqb-justify-between">
              <span className="hqb-text-gray-600">{t("Reservation")}</span>
              <span className="hqb-font-medium">#{payment?.reservation_number}</span>
            </div>
          </div>

          {/* Reason Input */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
              Refund Reason <span className="hqb-text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows="3"
              className="hqb-input-field"
              placeholder={t('Enter reason for refund...')}
              required
              autoFocus
            />
          </div>

          {/* Warning */}
          <div className="hqb-bg-yellow-50 hqb-border hqb-border-yellow-200 hqb-rounded-lg hqb-p-3 hqb-text-sm hqb-text-yellow-800">
            ⚠️ This action will:
            <ul className="hqb-list-disc hqb-list-inside hqb-mt-1 hqb-text-xs">
              <li>{t("Mark this payment as refunded")}</li>
              <li>{t("Update the reservation balance")}</li>
              <li>{t("Cannot be undone")}</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="hqb-flex hqb-justify-end hqb-gap-3 hqb-pt-4 hqb-border-t hqb-border-gray-200">
            <button type="button" onClick={onClose} className="hqb-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="hqb-btn-primary hqb-bg-orange-600 hover:hqb-bg-orange-700">
              Confirm Refund
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RefundModal;
