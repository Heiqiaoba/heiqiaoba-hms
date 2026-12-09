import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import settingsService from '../services/settingsService';
import { useAuth } from '../context/AuthContext';
import {
    FaSave,
    FaSpinner,
    FaHotel,
    FaPhone,
    FaEnvelope,
    FaMapMarkerAlt,
    FaGlobe,
    FaClock,
    FaUsers,
    FaUserPlus,
    FaEdit,
    FaTrash,
    FaHistory,
    FaTimes,
    FaCheck,
    FaUserCog,
    FaImage
} from 'react-icons/fa';
import { useI18n } from '../i18n';

const SettingsPage = () => {
    const { t } = useI18n();
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('settings');

    // Settings state
    const [settings, setSettings] = useState({
        hotel_name: '',
        hotel_address: '',
        hotel_phone: '',
        hotel_email: '',
        hotel_logo: '',
        currency: 'USD',
        timezone: 'UTC',
        check_in_time: '14:00',
        check_out_time: '11:00',
        tax_rate: 12.00,
        service_charge: 5.00,
        default_currency: 'USD'
    });

    // Users state
    const [users, setUsers] = useState([]);
    const [usersLoading, setUsersLoading] = useState(false);
    const [showUserModal, setShowUserModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [userForm, setUserForm] = useState({
        name: '',
        email: '',
        password: '',
        role: 'receptionist'
    });
    const [userSubmitting, setUserSubmitting] = useState(false);

    // Audit logs state
    const [auditLogs, setAuditLogs] = useState([]);
    const [expandedLog, setExpandedLog] = useState(null);
    const [auditLoading, setAuditLoading] = useState(false);

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            await fetchSettings();
            await fetchUsers();
            await fetchAuditLogs();
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSettings = async () => {
        try {
            const response = await settingsService.getSettings();
            if (response.success) {
                setSettings(response.data);
            }
        } catch (error) {
            toast.error(t('Failed to load settings'));
        }
    };

    const fetchUsers = async () => {
        setUsersLoading(true);
        try {
            const response = await settingsService.getUsers();
            if (response.success) {
                setUsers(response.data || []);
            }
        } catch (error) {
            toast.error(t('Failed to load users'));
        } finally {
            setUsersLoading(false);
        }
    };

    const fetchAuditLogs = async () => {
        setAuditLoading(true);
        try {
            const response = await settingsService.getAuditLogs(100);
            if (response.success) {
                setAuditLogs(response.data || []);
            }
        } catch (error) {
            console.error('Error fetching audit logs:', error);
        } finally {
            setAuditLoading(false);
        }
    };

    // ========== SETTINGS HANDLERS ==========
    const handleSettingsChange = (e) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, [name]: value }));
    };

    const handleSettingsSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const response = await settingsService.updateSettings(settings);
            if (response.success) {
                toast.success(t('Settings updated successfully'));
                setSettings(response.data);
            }
        } catch (error) {
            toast.error(error.message || 'Failed to update settings');
        } finally {
            setSaving(false);
        }
    };

    // ========== USER HANDLERS ==========
    const openUserModal = (user = null) => {
        if (user) {
            setEditingUser(user);
            setUserForm({
                name: user.name || '',
                email: user.email || '',
                password: '',
                role: user.role || 'receptionist'
            });
        } else {
            setEditingUser(null);
            setUserForm({
                name: '',
                email: '',
                password: '',
                role: 'receptionist'
            });
        }
        setShowUserModal(true);
    };

    const handleUserSubmit = async (e) => {
        e.preventDefault();
        if (!userForm.name || !userForm.email) {
            toast.error(t('Name and email are required'));
            return;
        }
        if (!editingUser && !userForm.password) {
            toast.error(t('Password is required for new users'));
            return;
        }

        setUserSubmitting(true);
        try {
            if (editingUser) {
                await settingsService.updateUser(editingUser.id, userForm);
                toast.success(t('User updated successfully'));
            } else {
                await settingsService.createUser(userForm);
                toast.success(t('User created successfully'));
            }
            setShowUserModal(false);
            fetchUsers();
        } catch (error) {
            toast.error(error.message || 'Failed to save user');
        } finally {
            setUserSubmitting(false);
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        if (id === user?.id) {
            toast.error(t('You cannot delete your own account'));
            return;
        }
        try {
            await settingsService.deleteUser(id);
            toast.success(t('User deleted successfully'));
            fetchUsers();
        } catch (error) {
            toast.error(error.message || 'Failed to delete user');
        }
    };

    const getRoleBadge = (role) => {
        const colors = {
            admin: 'hqb-bg-red-100 hqb-text-red-800',
            manager: 'hqb-bg-blue-100 hqb-text-blue-800',
            receptionist: 'hqb-bg-green-100 hqb-text-green-800',
            housekeeping: 'hqb-bg-yellow-100 hqb-text-yellow-800',
            maintenance: 'hqb-bg-purple-100 hqb-text-purple-800',
            accountant: 'hqb-bg-indigo-100 hqb-text-indigo-800'
        };
        return colors[role] || 'hqb-bg-gray-100 hqb-text-gray-800';
    };

    // ========== RENDER ==========
    if (loading) {
        return <div className="hqb-text-center hqb-py-12">{t("Loading settings...")}</div>;
    }

    return (
        <div>
            <div className="hqb-mb-6">
                <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{t('settings.title')}</h1>
                <p className="hqb-text-gray-600">{t("Manage hotel configuration, users, and audit logs")}</p>
            </div>

            {/* Tabs */}
            <div className="hqb-flex hqb-gap-2 hqb-mb-6 hqb-border-b hqb-border-gray-200">
                <button
                    onClick={() => setActiveTab('settings')}
                    className={`hqb-px-4 hqb-py-2 hqb-border-b-2 hqb-transition-colors hqb-flex hqb-items-center hqb-gap-2 ${
                        activeTab === 'settings'
                            ? 'hqb-border-primary-500 hqb-text-primary-600'
                            : 'hqb-border-transparent hqb-text-gray-500 hover:hqb-text-gray-700'
                    }`}
                >
                    <FaHotel /> Settings
                </button>
                <button
                    onClick={() => setActiveTab('users')}
                    className={`hqb-px-4 hqb-py-2 hqb-border-b-2 hqb-transition-colors hqb-flex hqb-items-center hqb-gap-2 ${
                        activeTab === 'users'
                            ? 'hqb-border-primary-500 hqb-text-primary-600'
                            : 'hqb-border-transparent hqb-text-gray-500 hover:hqb-text-gray-700'
                    }`}
                >
                    <FaUsers /> Users
                </button>
                <button
                    onClick={() => setActiveTab('audit')}
                    className={`hqb-px-4 hqb-py-2 hqb-border-b-2 hqb-transition-colors hqb-flex hqb-items-center hqb-gap-2 ${
                        activeTab === 'audit'
                            ? 'hqb-border-primary-500 hqb-text-primary-600'
                            : 'hqb-border-transparent hqb-text-gray-500 hover:hqb-text-gray-700'
                    }`}
                >
                    <FaHistory /> Audit Logs
                </button>
            </div>

            {/* ============================================ */}
            {/* TAB 1: SETTINGS */}
            {/* ============================================ */}
            {activeTab === 'settings' && (
                <form onSubmit={handleSettingsSubmit} className="hqb-max-w-4xl">
                    <div className="hqb-card">
                        <div className="hqb-grid hqb-grid-cols-1 md:hqb-grid-cols-2 hqb-gap-4">
                            {/* Hotel Name */}
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    <FaHotel className="hqb-inline hqb-mr-1" /> Hotel Name
                                </label>
                                <input
                                    type="text"
                                    name="hotel_name"
                                    value={settings.hotel_name || ''}
                                    onChange={handleSettingsChange}
                                    className="hqb-input-field"
                                    placeholder={t('My Hotel')}
                                />
                            </div>

                            {/* Hotel Email */}
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    <FaEnvelope className="hqb-inline hqb-mr-1" /> Hotel Email
                                </label>
                                <input
                                    type="email"
                                    name="hotel_email"
                                    value={settings.hotel_email || ''}
                                    onChange={handleSettingsChange}
                                    className="hqb-input-field"
                                    placeholder="info@example.com"
                                />
                            </div>

                            {/* Hotel Phone */}
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    <FaPhone className="hqb-inline hqb-mr-1" /> Hotel Phone
                                </label>
                                <input
                                    type="text"
                                    name="hotel_phone"
                                    value={settings.hotel_phone || ''}
                                    onChange={handleSettingsChange}
                                    className="hqb-input-field"
                                    placeholder="+251 920 954 224"
                                />
                            </div>

                            {/* Hotel Address */}
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    <FaMapMarkerAlt className="hqb-inline hqb-mr-1" /> Hotel Address
                                </label>
                                <input
                                    type="text"
                                    name="hotel_address"
                                    value={settings.hotel_address || ''}
                                    onChange={handleSettingsChange}
                                    className="hqb-input-field"
                                    placeholder="123 Main Street, City"
                                />
                            </div>

                            {/* Currency */}
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    <FaGlobe className="hqb-inline hqb-mr-1" /> Currency
                                </label>
                                <select
                                    name="currency"
                                    value={settings.currency || 'USD'}
                                    onChange={handleSettingsChange}
                                    className="hqb-input-field"
                                >
                                    <option value="USD">USD ($)</option>
                                    <option value="EUR">{t("EUR (€)")}</option>
                                    <option value="GBP">{t("GBP (£)")}</option>
                                    <option value="CNY">{t("CNY (¥)")}</option>
                                </select>
                            </div>

                            {/* Timezone */}
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    <FaClock className="hqb-inline hqb-mr-1" /> Timezone
                                </label>
                                <select
                                    name="timezone"
                                    value={settings.timezone || 'UTC'}
                                    onChange={handleSettingsChange}
                                    className="hqb-input-field"
                                >
                                    <option value="UTC">UTC</option>
                                    <option value="Asia/Shanghai">上海</option>
                                    <option value="America/New_York">{t("New York")}</option>
                                    <option value="Europe/London">{t("London")}</option>
                                    <option value="Asia/Dubai">{t("Dubai")}</option>
                                </select>
                            </div>

                            {/* Check-in Time */}
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Check-in Time
                                </label>
                                <input
                                    type="time"
                                    name="check_in_time"
                                    value={settings.check_in_time || '14:00'}
                                    onChange={handleSettingsChange}
                                    className="hqb-input-field"
                                />
                            </div>

                            {/* Check-out Time */}
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Check-out Time
                                </label>
                                <input
                                    type="time"
                                    name="check_out_time"
                                    value={settings.check_out_time || '11:00'}
                                    onChange={handleSettingsChange}
                                    className="hqb-input-field"
                                />
                            </div>

                            {/* Tax Rate */}
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Tax Rate (%)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    name="tax_rate"
                                    value={settings.tax_rate || 0}
                                    onChange={handleSettingsChange}
                                    className="hqb-input-field"
                                />
                            </div>

                            {/* Service Charge */}
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Service Charge (%)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    name="service_charge"
                                    value={settings.service_charge || 0}
                                    onChange={handleSettingsChange}
                                    className="hqb-input-field"
                                />
                            </div>

                            {/* Default Currency */}
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Default Currency
                                </label>
                                <select
                                    name="default_currency"
                                    value={settings.default_currency || 'USD'}
                                    onChange={handleSettingsChange}
                                    className="hqb-input-field"
                                >
                                    <option value="USD">USD ($)</option>
                                    <option value="EUR">{t("EUR (€)")}</option>
                                    <option value="GBP">{t("GBP (£)")}</option>
                                    <option value="CNY">{t("CNY (¥)")}</option>
                                </select>
                            </div>

                            {/* Logo URL */}
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    <FaImage className="hqb-inline hqb-mr-1" /> Logo URL
                                </label>
                                <input
                                    type="text"
                                    name="hotel_logo"
                                    value={settings.hotel_logo || ''}
                                    onChange={handleSettingsChange}
                                    className="hqb-input-field"
                                    placeholder="https://example.com/logo.png"
                                />
                            </div>
                        </div>

                        <div className="hqb-mt-6 hqb-flex hqb-justify-end">
                            <button
                                type="submit"
                                disabled={saving}
                                className="hqb-btn-primary hqb-flex hqb-items-center hqb-gap-2"
                            >
                                {saving ? <FaSpinner className="hqb-animate-spin" /> : <FaSave />}
                                {saving ? 'Saving...' : 'Save Settings'}
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {/* ============================================ */}
            {/* TAB 2: USERS */}
            {/* ============================================ */}
            {activeTab === 'users' && (
                <div>
                    <div className="hqb-flex hqb-justify-between hqb-items-center hqb-mb-4">
                        <p className="hqb-text-gray-600">{t("Manage staff users and roles")}</p>
                        <button
                            onClick={() => openUserModal()}
                            className="hqb-btn-primary hqb-flex hqb-items-center hqb-gap-2"
                        >
                            <FaUserPlus /> Add User
                        </button>
                    </div>

                    {usersLoading ? (
                        <div className="hqb-text-center hqb-py-8">{t("Loading users...")}</div>
                    ) : users.length === 0 ? (
                        <div className="hqb-card hqb-text-center hqb-py-8 hqb-text-gray-500">{t("No users found")}</div>
                    ) : (
                        <div className="hqb-card hqb-overflow-x-auto">
                            <table className="hqb-w-full">
                                <thead>
                                    <tr className="hqb-border-b hqb-border-gray-200">
                                        <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Name")}</th>
                                        <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Email")}</th>
                                        <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Role")}</th>
                                        <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Status")}</th>
                                        <th className="hqb-text-center hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Actions")}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(u => (
                                        <tr key={u.id} className="hqb-border-b hqb-border-gray-100 hover:hqb-bg-gray-50 hqb-transition">
                                            <td className="hqb-py-3 hqb-px-4 hqb-font-medium hqb-text-gray-900">{u.name}</td>
                                            <td className="hqb-py-3 hqb-px-4 hqb-text-gray-600">{u.email}</td>
                                            <td className="hqb-py-3 hqb-px-4">
                                                <span className={`hqb-px-2 hqb-py-1 hqb-text-xs hqb-font-medium hqb-rounded-full ${getRoleBadge(u.role)}`}>
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="hqb-py-3 hqb-px-4">
                                                <span className={`hqb-px-2 hqb-py-1 hqb-text-xs hqb-font-medium hqb-rounded-full ${u.is_active ? 'hqb-bg-green-100 hqb-text-green-800' : 'hqb-bg-red-100 hqb-text-red-800'}`}>
                                                    {u.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="hqb-py-3 hqb-px-4 hqb-text-center">
                                                <div className="hqb-flex hqb-items-center hqb-justify-center hqb-gap-2">
                                                    <button
                                                        onClick={() => openUserModal(u)}
                                                        className="hqb-p-1.5 hqb-text-blue-600 hover:hqb-bg-blue-50 hqb-rounded hqb-transition-colors"
                                                        title={t('Edit')}
                                                    >
                                                        <FaEdit />
                                                    </button>
                                                    {u.id !== user?.id && (
                                                        <button
                                                            onClick={() => handleDeleteUser(u.id)}
                                                            className="hqb-p-1.5 hqb-text-red-600 hover:hqb-bg-red-50 hqb-rounded hqb-transition-colors"
                                                            title={t('Delete')}
                                                        >
                                                            <FaTrash />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* ============================================ */}
            {/* TAB 3: AUDIT LOGS */}
            {/* ============================================ */}
            {activeTab === 'audit' && (
                <div>
                    <div className="hqb-flex hqb-justify-between hqb-items-center hqb-mb-4">
                        <p className="hqb-text-gray-600">{t("System activity log")}</p>
                        <button
                            onClick={fetchAuditLogs}
                            className="hqb-btn-secondary hqb-text-sm"
                        >
                            Refresh
                        </button>
                    </div>

                    {auditLoading ? (
                        <div className="hqb-text-center hqb-py-8">{t("Loading audit logs...")}</div>
                    ) : auditLogs.length === 0 ? (
                        <div className="hqb-card hqb-text-center hqb-py-8 hqb-text-gray-500">{t("No audit logs found")}</div>
                    ) : (
                        <div className="hqb-card hqb-overflow-x-auto">
                            <table className="hqb-w-full">
                                <thead>
                                    <tr className="hqb-border-b hqb-border-gray-200">
                                        <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Time")}</th>
                                        <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("User")}</th>
                                        <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Action")}</th>
                                        <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Entity")}</th>
                                        <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Details")}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {auditLogs.map(log => (
                                        <React.Fragment key={log.id}>
                                        <tr className="hqb-border-b hqb-border-gray-100 hover:hqb-bg-gray-50 hqb-transition">
                                            <td className="hqb-py-3 hqb-px-4 hqb-text-sm hqb-text-gray-500">
                                                {new Date(log.created_at).toLocaleString()}
                                            </td>
                                            <td className="hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-medium hqb-text-gray-900">
                                                {log.user_name || 'System'}
                                            </td>
                                            <td className="hqb-py-3 hqb-px-4">
                                                <span className={`hqb-px-2 hqb-py-1 hqb-text-xs hqb-font-medium hqb-rounded-full ${
                                                    log.action === 'CREATE' ? 'hqb-bg-green-100 hqb-text-green-800' :
                                                    log.action === 'UPDATE' ? 'hqb-bg-blue-100 hqb-text-blue-800' :
                                                    log.action === 'DELETE' ? 'hqb-bg-red-100 hqb-text-red-800' :
                                                    log.action === 'REFUND' ? 'hqb-bg-purple-100 hqb-text-purple-800' :
                                                    'hqb-bg-gray-100 hqb-text-gray-800'
                                                }`}>
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="hqb-py-3 hqb-px-4 hqb-text-sm hqb-text-gray-600 hqb-capitalize">
                                                {log.entity}
                                            </td>
                                            <td className="hqb-py-3 hqb-px-4 hqb-text-sm hqb-text-gray-500">
                                                <button
                                                    type="button"
                                                    onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
                                                    className="hqb-text-primary-600 hover:hqb-underline"
                                                    title="查看变更详情"
                                                >
                                                    {log.entity_id ? `ID: ${log.entity_id}` : '-'} {log.previous_data || log.new_data ? '· 详情' : ''}
                                                </button>
                                            </td>
                                        </tr>
                                        {expandedLog === log.id && (
                                            <tr key={`${log.id}-detail`} className="hqb-bg-gray-50">
                                                <td colSpan={5} className="hqb-py-3 hqb-px-4">
                                                    <div className="hqb-grid hqb-grid-cols-1 md:hqb-grid-cols-2 hqb-gap-4">
                                                        <div>
                                                            <p className="hqb-text-xs hqb-font-semibold hqb-text-gray-500 hqb-mb-1">{t("Before")}</p>
                                                            <pre className="hqb-text-xs hqb-bg-white hqb-p-2 hqb-rounded hqb-overflow-x-auto">
                                                                {log.previous_data ? JSON.stringify(typeof log.previous_data === 'string' ? JSON.parse(log.previous_data || '{}') : log.previous_data, null, 2) : '-'}
                                                            </pre>
                                                        </div>
                                                        <div>
                                                            <p className="hqb-text-xs hqb-font-semibold hqb-text-gray-500 hqb-mb-1">{t("After")}</p>
                                                            <pre className="hqb-text-xs hqb-bg-white hqb-p-2 hqb-rounded hqb-overflow-x-auto">
                                                                {log.new_data ? JSON.stringify(typeof log.new_data === 'string' ? JSON.parse(log.new_data || '{}') : log.new_data, null, 2) : '-'}
                                                            </pre>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        </React.Fragment>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* ============================================ */}
            {/* USER MODAL */}
            {/* ============================================ */}
            {showUserModal && (
                <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
                    <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-md hqb-w-full">
                        <div className="hqb-flex hqb-items-center hqb-justify-between hqb-p-4 hqb-border-b hqb-border-gray-200">
                            <h2 className="hqb-text-lg hqb-font-bold hqb-text-gray-900">
                                {editingUser ? 'Edit User' : 'Add User'}
                            </h2>
                            <button
                                onClick={() => setShowUserModal(false)}
                                className="hqb-p-1 hover:hqb-bg-gray-100 hqb-rounded-lg hqb-transition-colors"
                            >
                                <FaTimes className="hqb-h-5 hqb-w-5 hqb-text-gray-500" />
                            </button>
                        </div>

                        <form onSubmit={handleUserSubmit} className="hqb-p-6 hqb-space-y-4">
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Full Name <span className="hqb-text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={userForm.name}
                                    onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                                    className="hqb-input-field"
                                    placeholder={t('John Doe')}
                                    required
                                />
                            </div>

                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Email <span className="hqb-text-red-500">*</span>
                                </label>
                                <input
                                    type="email"
                                    value={userForm.email}
                                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                                    className="hqb-input-field"
                                    placeholder="john@example.com"
                                    required
                                />
                            </div>

                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Password {!editingUser && <span className="hqb-text-red-500">*</span>}
                                </label>
                                <input
                                    type="password"
                                    value={userForm.password}
                                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                                    className="hqb-input-field"
                                    placeholder={editingUser ? 'Leave blank to keep current' : '********'}
                                    required={!editingUser}
                                    minLength={6}
                                />
                                {editingUser && (
                                    <p className="hqb-text-xs hqb-text-gray-500 hqb-mt-1">{t("Leave blank to keep current password")}</p>
                                )}
                            </div>

                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Role <span className="hqb-text-red-500">*</span>
                                </label>
                                <select
                                    value={userForm.role}
                                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                                    className="hqb-input-field"
                                    required
                                >
                                    <option value="admin">{t("Admin")}</option>
                                    <option value="manager">{t("Manager")}</option>
                                    <option value="receptionist">{t("Receptionist")}</option>
                                    <option value="housekeeping">{t("Housekeeping")}</option>
                                    <option value="maintenance">{t("Maintenance")}</option>
                                    <option value="accountant">{t("Accountant")}</option>
                                </select>
                            </div>

                            <div className="hqb-flex hqb-justify-end hqb-gap-3 hqb-pt-4 hqb-border-t hqb-border-gray-200">
                                <button
                                    type="button"
                                    onClick={() => setShowUserModal(false)}
                                    className="hqb-btn-secondary"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={userSubmitting}
                                    className="hqb-btn-primary hqb-flex hqb-items-center hqb-gap-2"
                                >
                                    {userSubmitting ? <FaSpinner className="hqb-animate-spin" /> : <FaCheck />}
                                    {userSubmitting ? 'Saving...' : (editingUser ? 'Update' : 'Create')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SettingsPage;
