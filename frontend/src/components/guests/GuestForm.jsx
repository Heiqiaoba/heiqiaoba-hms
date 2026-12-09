import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaTimes } from 'react-icons/fa';
import guestService from '../../services/guestService';
import { useI18n } from '../../i18n';

// Validators：中国大陆手机号（1 开头 11 位）
const isValidPhone = (phone) => {
    const { t } = useI18n();
    if (!phone) return false;
    const cleaned = phone.replace(/[\s\-()]/g, '');
    return /^1\d{10}$/.test(cleaned);
};

const isValidEmail = (email) => {
    if (!email) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const GuestForm = ({ guest, onClose, onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        country: '',
        id_type: 'passport',
        id_number: '',
        date_of_birth: '',
        gender: 'other',
        nationality: '',
        emergency_contact_name: '',
        emergency_contact_phone: '',
        notes: '',
        password: '' // ✅ NEW: for guest login
    });

    useEffect(() => {
        if (guest) {
            setFormData({
                first_name: guest.first_name || '',
                last_name: guest.last_name || '',
                email: guest.email || '',
                phone: guest.phone || '',
                address: guest.address || '',
                city: guest.city || '',
                country: guest.country || '',
                id_type: guest.id_type || 'passport',
                id_number: guest.id_number || '',
                date_of_birth: guest.date_of_birth || '',
                gender: guest.gender || 'other',
                nationality: guest.nationality || '',
                emergency_contact_name: guest.emergency_contact_name || '',
                emergency_contact_phone: guest.emergency_contact_phone || '',
                notes: guest.notes || '',
                password: '' // never pre-fill password for security
            });
        }
    }, [guest]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Required fields
        if (!formData.first_name || !formData.last_name) {
            toast.error(t('First name and last name are required'));
            return;
        }

        if (!formData.email) {
            toast.error(t('Email is required'));
            return;
        }
        if (!isValidEmail(formData.email)) {
            toast.error(t('请输入有效的邮箱地址'));
            return;
        }

        if (!formData.phone) {
            toast.error(t('Phone number is required'));
            return;
        }
        if (!isValidPhone(formData.phone)) {
            toast.error(t('请输入 11 位中国大陆手机号'));
            return;
        }

        // ✅ Password validation – only required when creating a new guest
        if (!guest && !formData.password) {
            toast.error(t('Password is required for new guests'));
            return;
        }
        if (formData.password && formData.password.length < 6) {
            toast.error(t('Password must be at least 6 characters'));
            return;
        }

        setLoading(true);
        try {
            // Prepare data – remove password if empty (for updates)
            const submitData = { ...formData };
            if (!submitData.password) {
                delete submitData.password;
            }

            if (guest) {
                await guestService.updateGuest(guest.id, submitData);
                toast.success(t('Guest updated successfully'));
            } else {
                await guestService.createGuest(submitData);
                toast.success(t('Guest created successfully'));
            }
            onSuccess();
        } catch (error) {
            console.error('❌ Error saving guest:', error);
            toast.error(error.message || 'Failed to save guest');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-overflow-y-auto hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
            <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-2xl hqb-w-full hqb-max-h-[90vh] hqb-overflow-y-auto">
                <div className="hqb-sticky hqb-top-0 hqb-bg-white hqb-border-b hqb-border-gray-200 hqb-px-6 hqb-py-4 hqb-flex hqb-justify-between hqb-items-center">
                    <h2 className="hqb-text-xl hqb-font-bold hqb-text-gray-900">
                        {guest ? 'Edit Guest' : 'Add New Guest'}
                    </h2>
                    <button onClick={onClose} className="hqb-p-2 hover:hqb-bg-gray-100 hqb-rounded-lg hqb-transition-colors">
                        <FaTimes className="hqb-h-5 hqb-w-5 hqb-text-gray-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="hqb-p-6">
                    <div className="hqb-grid hqb-grid-cols-1 md:hqb-grid-cols-2 hqb-gap-4">
                        {/* Personal Info */}
                        <div>
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                First Name <span className="hqb-text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="first_name"
                                value={formData.first_name}
                                onChange={handleChange}
                                className="hqb-input-field"
                                placeholder={t('John')}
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
                                value={formData.last_name}
                                onChange={handleChange}
                                className="hqb-input-field"
                                placeholder={t('Smith')}
                                required
                            />
                        </div>

                        <div>
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                Email <span className="hqb-text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="hqb-input-field"
                                placeholder="name@example.com"
                                required
                            />
                            <p className="hqb-text-xs hqb-text-gray-500 hqb-mt-1">
                                请输入有效邮箱地址
                            </p>
                        </div>

                        <div>
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                Phone <span className="hqb-text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="hqb-input-field"
                                placeholder="13800138000"
                                required
                            />
                            <p className="hqb-text-xs hqb-text-gray-500 hqb-mt-1">
                                11 位手机号，例如 13800138000
                            </p>
                        </div>

                        {/* ✅ NEW: Password Field */}
                        <div>
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                Password {!guest && <span className="hqb-text-red-500">*</span>}
                            </label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="hqb-input-field"
                                placeholder={guest ? t('Leave blank to keep current password') : 'Set a password for guest login'}
                            />
                            <p className="hqb-text-xs hqb-text-gray-500 hqb-mt-1">
                                {guest
                                    ? 'Leave empty to keep existing password'
                                    : 'Guest will use this to log in and view their reservations'}
                            </p>
                        </div>

                        {/* Address & Location */}
                        <div>
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Address")}</label>
                            <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                className="hqb-input-field"
                                placeholder="123 Main Street"
                            />
                        </div>

                        <div>
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("City")}</label>
                            <input
                                type="text"
                                name="city"
                                value={formData.city}
                                onChange={handleChange}
                                className="hqb-input-field"
                                placeholder="上海"
                            />
                        </div>

                        <div>
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Country")}</label>
                            <input
                                type="text"
                                name="country"
                                value={formData.country}
                                onChange={handleChange}
                                className="hqb-input-field"
                                placeholder="中国"
                            />
                        </div>

                        {/* ID & Personal Details */}
                        <div>
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("ID Type")}</label>
                            <select
                                name="id_type"
                                value={formData.id_type}
                                onChange={handleChange}
                                className="hqb-input-field"
                            >
                                <option value="passport">{t("Passport")}</option>
                                <option value="national_id">{t("National ID")}</option>
                                <option value="driver_license">{t("Driver's License")}</option>
                                <option value="other">{t("Other")}</option>
                            </select>
                        </div>

                        <div>
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("ID Number")}</label>
                            <input
                                type="text"
                                name="id_number"
                                value={formData.id_number}
                                onChange={handleChange}
                                className="hqb-input-field"
                                placeholder={t('ID Number')}
                            />
                        </div>

                        <div>
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Date of Birth")}</label>
                            <input
                                type="date"
                                name="date_of_birth"
                                value={formData.date_of_birth}
                                onChange={handleChange}
                                className="hqb-input-field"
                            />
                        </div>

                        <div>
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Gender")}</label>
                            <select
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                className="hqb-input-field"
                            >
                                <option value="male">{t("Male")}</option>
                                <option value="female">{t("Female")}</option>
                                <option value="other">{t("Other")}</option>
                            </select>
                        </div>

                        <div>
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Nationality")}</label>
                            <input
                                type="text"
                                name="nationality"
                                value={formData.nationality}
                                onChange={handleChange}
                                className="hqb-input-field"
                                placeholder="中国"
                            />
                        </div>

                        <div>
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Emergency Contact Name")}</label>
                            <input
                                type="text"
                                name="emergency_contact_name"
                                value={formData.emergency_contact_name}
                                onChange={handleChange}
                                className="hqb-input-field"
                                placeholder={t('Emergency Contact')}
                            />
                        </div>

                        <div>
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Emergency Contact Phone")}</label>
                            <input
                                type="text"
                                name="emergency_contact_phone"
                                value={formData.emergency_contact_phone}
                                onChange={handleChange}
                                className="hqb-input-field"
                                placeholder="13800138000"
                            />
                        </div>

                        <div className="md:hqb-col-span-2">
                            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Notes")}</label>
                            <textarea
                                name="notes"
                                value={formData.notes}
                                onChange={handleChange}
                                rows="3"
                                className="hqb-input-field"
                                placeholder={t('Additional notes...')}
                            />
                        </div>
                    </div>

                    <div className="hqb-mt-6 hqb-flex hqb-justify-end hqb-gap-3 hqb-border-t hqb-border-gray-200 hqb-pt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="hqb-btn-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="hqb-btn-primary"
                        >
                            {loading ? 'Saving...' : (guest ? 'Update Guest' : 'Create Guest')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default GuestForm;
