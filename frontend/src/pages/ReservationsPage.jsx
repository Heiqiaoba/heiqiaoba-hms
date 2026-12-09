
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
    FaPlus,
    FaSearch,
    FaSyncAlt,
    FaEdit,
    FaTimes,
    FaSignInAlt,
    FaSignOutAlt,
    FaCalendarAlt,
    FaBed,
    FaDownload,
} from 'react-icons/fa';

import { exportCsv } from '../utils/csv';
import reservationService from '../services/reservationService';
import ReservationForm from '../components/reservations/ReservationForm';
import { useI18n } from '../i18n';

const getErrorMessage = (error) => {
    if (typeof error === 'string') return error;
    return error?.message || error?.error || t('Something went wrong');
};

const formatDate = (value) => {
    if (!value) return '-';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);

    return date.toLocaleDateString();
};

const formatCurrency = (value) =>
    Number(value || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

const getGuestName = (reservation) => {
    const name = `${reservation.first_name || ''} ${reservation.last_name || ''}`.trim();
    return name || reservation.guest_name || `Guest #${reservation.guest_id || ''}`;
};

const statusClass = (status) => {
    const value = String(status || '').toLowerCase();

    if (value === 'confirmed') return 'hqb-bg-blue-100 hqb-text-blue-800';
    if (value === 'pending') return 'hqb-bg-yellow-100 hqb-text-yellow-800';
    if (value === 'checked_in') return 'hqb-bg-green-100 hqb-text-green-800';
    if (value === 'checked_out') return 'hqb-bg-gray-100 hqb-text-gray-700';
    if (value === 'cancelled') return 'hqb-bg-red-100 hqb-text-red-800';
    if (value === 'no_show') return 'hqb-bg-orange-100 hqb-text-orange-800';

    return 'hqb-bg-gray-100 hqb-text-gray-700';
};

const ReservationsPage = () => {
    const { t } = useI18n();
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [dateFilter, setDateFilter] = useState('');

    const [page, setPage] = useState(1);
    const [limit] = useState(20);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 1,
    });

    const [showForm, setShowForm] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState(null);

    const fetchReservations = useCallback(async () => {
        setLoading(true);

        try {
            const response = await reservationService.getReservations(
                page,
                limit,
                statusFilter,
                dateFilter
            );

            const rows = Array.isArray(response.data) ? response.data : [];

            setReservations(rows);
            setPagination({
                page: Number(response.pagination?.page) || page,
                limit: Number(response.pagination?.limit) || limit,
                total: Number(response.pagination?.total) || rows.length,
                totalPages: Number(response.pagination?.totalPages) || 1,
            });
        } catch (error) {
            console.error('Failed to load reservations:', error);
            toast.error(getErrorMessage(error));
            setReservations([]);
        } finally {
            setLoading(false);
        }
    }, [page, limit, statusFilter, dateFilter]);

    useEffect(() => {
        fetchReservations();
    }, [fetchReservations]);

    const openCreateForm = () => {
        setSelectedReservation(null);
        setShowForm(true);
    };

    const openEditForm = (reservation) => {
        setSelectedReservation(reservation);
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setSelectedReservation(null);
    };

    const handleFormSuccess = async () => {
        closeForm();
        await fetchReservations();
    };

    const handleCancel = async (reservation) => {
        const confirmed = window.confirm(
            `Are you sure you want to cancel reservation #${reservation.id}?`
        );

        if (!confirmed) return;

        setActionLoading(reservation.id);

        try {
            await reservationService.cancelReservation(reservation.id);
            toast.success(t('Reservation cancelled successfully'));
            await fetchReservations();
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setActionLoading(null);
        }
    };

    const handleCheckIn = async (reservation) => {
        const confirmed = window.confirm(
            `Check in ${getGuestName(reservation)} for reservation #${reservation.id}?`
        );

        if (!confirmed) return;

        setActionLoading(reservation.id);

        try {
            await reservationService.checkIn(reservation.id);
            toast.success(t('Guest checked in successfully'));
            await fetchReservations();
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setActionLoading(null);
        }
    };

    const handleCheckOut = async (reservation) => {
        const confirmed = window.confirm(
            `Check out ${getGuestName(reservation)} for reservation #${reservation.id}?`
        );

        if (!confirmed) return;

        setActionLoading(reservation.id);

        try {
            await reservationService.checkOut(reservation.id);
            toast.success(t('Guest checked out successfully'));
            await fetchReservations();
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setActionLoading(null);
        }
    };

    const filteredReservations = useMemo(() => {
        const value = search.trim().toLowerCase();

        if (!value) return reservations;

        return reservations.filter((reservation) => {
            const guestName = getGuestName(reservation).toLowerCase();
            const roomNumber = String(reservation.room_number || '').toLowerCase();
            const reservationId = String(reservation.id || '').toLowerCase();
            const email = String(reservation.email || '').toLowerCase();

            return (
                guestName.includes(value) ||
                roomNumber.includes(value) ||
                reservationId.includes(value) ||
                email.includes(value)
            );
        });
    }, [reservations, search]);

    const canEditOrCancel = (status) =>
        ['pending', 'confirmed'].includes(String(status || '').toLowerCase());

    const canCheckIn = (status) =>
        ['pending', 'confirmed'].includes(String(status || '').toLowerCase());

    const canCheckOut = (status) =>
        String(status || '').toLowerCase() === 'checked_in';

    const changeStatusFilter = (value) => {
        setPage(1);
        setStatusFilter(value);
    };

    const changeDateFilter = (value) => {
        setPage(1);
        setDateFilter(value);
    };

    return (
        <div className="hqb-space-y-6 hqb-p-4 md:hqb-p-6">
            {/* Page heading */}
            <div className="hqb-flex hqb-flex-col hqb-justify-between hqb-gap-4 md:hqb-flex-row md:hqb-items-center">
                <div>
                    <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{t('reservations.title')}</h1>
                    <p className="hqb-mt-1 hqb-text-sm hqb-text-gray-500">
                        Manage guest bookings, room assignments, check-ins, and check-outs.
                    </p>
                </div>

                <div className="hqb-flex hqb-flex-wrap hqb-gap-2">
                    <button
                        type="button"
                        onClick={fetchReservations}
                        disabled={loading}
                        className="hqb-btn-secondary hqb-flex hqb-items-center hqb-justify-center hqb-gap-2"
                    >
                        <FaSyncAlt className={loading ? 'hqb-animate-spin' : ''} />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={() => exportCsv(reservations, [
                            { key: 'id', label: t('ID') },
                            { key: 'reservation_number', label: t('Reservation') },
                            { key: 'guest_name', label: t('Guest') },
                            { key: 'room_number', label: t('Room') },
                            { key: 'check_in_date', label: 'Check-in' },
                            { key: 'check_out_date', label: 'Check-out' },
                            { key: 'total_amount', label: t('Total') },
                            { key: 'reservation_status', label: t('Status') }
                        ], 'HeiQiaoBa-HMS-reservations.csv')}
                        className="hqb-btn-secondary hqb-flex hqb-items-center hqb-justify-center hqb-gap-2"
                    >
                        <FaDownload />
                        Export CSV
                    </button>

                    <button
                        type="button"
                        onClick={openCreateForm}
                        className="hqb-btn-primary hqb-flex hqb-items-center hqb-justify-center hqb-gap-2"
                    >
                        <FaPlus />
                        New Reservation
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="hqb-grid hqb-grid-cols-1 hqb-gap-3 hqb-rounded-xl hqb-border hqb-border-gray-200 hqb-bg-white hqb-p-4 md:hqb-grid-cols-3">
                <div className="hqb-relative">
                    <FaSearch className="hqb-absolute hqb-left-3 hqb-top-3 hqb-text-gray-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={t('Search guest, room, or reservation...')}
                        className="hqb-input-field hqb-pl-10"
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(event) => changeStatusFilter(event.target.value)}
                    className="hqb-input-field"
                >
                    <option value="">{t("All statuses")}</option>
                    <option value="pending">{t("Pending")}</option>
                    <option value="confirmed">{t("Confirmed")}</option>
                    <option value="checked_in">{t("Checked in")}</option>
                    <option value="checked_out">{t("Checked out")}</option>
                    <option value="cancelled">{t("Cancelled")}</option>
                    <option value="no_show">{t("No show")}</option>
                </select>

                <input
                    type="date"
                    value={dateFilter}
                    onChange={(event) => changeDateFilter(event.target.value)}
                    className="hqb-input-field"
                    title={t('Filter by reservation date')}
                />
            </div>

            {/* Reservation table */}
            <div className="hqb-overflow-hidden hqb-rounded-xl hqb-border hqb-border-gray-200 hqb-bg-white hqb-shadow-sm">
                {loading ? (
                    <div className="hqb-p-12 hqb-text-center hqb-text-gray-500">
                        Loading reservations...
                    </div>
                ) : filteredReservations.length === 0 ? (
                    <div className="hqb-p-12 hqb-text-center">
                        <FaCalendarAlt className="hqb-mx-auto hqb-mb-3 hqb-h-10 hqb-w-10 hqb-text-gray-300" />
                        <h3 className="hqb-font-semibold hqb-text-gray-700">{t("No reservations found")}</h3>
                        <p className="hqb-mt-1 hqb-text-sm hqb-text-gray-500">
                            Try changing your filters or create a new reservation.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="hqb-overflow-x-auto">
                            <table className="hqb-min-w-full hqb-divide-y hqb-divide-gray-200">
                                <thead className="hqb-bg-gray-50">
                                    <tr>
                                        <th className="hqb-px-4 hqb-py-3 hqb-text-left hqb-text-xs hqb-font-semibold hqb-uppercase hqb-text-gray-500">
                                            Reservation
                                        </th>
                                        <th className="hqb-px-4 hqb-py-3 hqb-text-left hqb-text-xs hqb-font-semibold hqb-uppercase hqb-text-gray-500">
                                            Guest
                                        </th>
                                        <th className="hqb-px-4 hqb-py-3 hqb-text-left hqb-text-xs hqb-font-semibold hqb-uppercase hqb-text-gray-500">
                                            Room
                                        </th>
                                        <th className="hqb-px-4 hqb-py-3 hqb-text-left hqb-text-xs hqb-font-semibold hqb-uppercase hqb-text-gray-500">
                                            Stay
                                        </th>
                                        <th className="hqb-px-4 hqb-py-3 hqb-text-left hqb-text-xs hqb-font-semibold hqb-uppercase hqb-text-gray-500">
                                            Amount
                                        </th>
                                        <th className="hqb-px-4 hqb-py-3 hqb-text-left hqb-text-xs hqb-font-semibold hqb-uppercase hqb-text-gray-500">
                                            Status
                                        </th>
                                        <th className="hqb-px-4 hqb-py-3 hqb-text-right hqb-text-xs hqb-font-semibold hqb-uppercase hqb-text-gray-500">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="hqb-divide-y hqb-divide-gray-100">
                                    {filteredReservations.map((reservation) => {
                                        const status = String(reservation.status || '').toLowerCase();
                                        const busy = actionLoading === reservation.id;

                                        return (
                                            <tr key={reservation.id} className="hover:hqb-bg-gray-50">
                                                <td className="hqb-whitespace-nowrap hqb-px-4 hqb-py-4">
                                                    <span className="hqb-font-semibold hqb-text-gray-900">
                                                        #{reservation.id}
                                                    </span>
                                                    <span className="hqb-mt-1 hqb-block hqb-text-xs hqb-text-gray-500">
                                                        {reservation.source || 'direct'}
                                                    </span>
                                                </td>

                                                <td className="hqb-px-4 hqb-py-4">
                                                    <span className="hqb-font-medium hqb-text-gray-900">
                                                        {getGuestName(reservation)}
                                                    </span>
                                                    <span className="hqb-mt-1 hqb-block hqb-text-xs hqb-text-gray-500">
                                                        {reservation.email || '-'}
                                                    </span>
                                                </td>

                                                <td className="hqb-whitespace-nowrap hqb-px-4 hqb-py-4">
                                                    <span className="hqb-flex hqb-items-center hqb-gap-2 hqb-text-sm hqb-text-gray-700">
                                                        <FaBed className="hqb-text-gray-400" />
                                                        {reservation.room_number || reservation.room_id || '-'}
                                                    </span>
                                                    <span className="hqb-mt-1 hqb-block hqb-text-xs hqb-text-gray-500">
                                                        {reservation.room_type_name || ''}
                                                    </span>
                                                </td>

                                                <td className="hqb-whitespace-nowrap hqb-px-4 hqb-py-4 hqb-text-sm hqb-text-gray-600">
                                                    <span className="hqb-block">{formatDate(reservation.check_in_date)}</span>
                                                    <span className="hqb-block hqb-text-xs hqb-text-gray-400">
                                                        to {formatDate(reservation.check_out_date)}
                                                    </span>
                                                </td>

                                                <td className="hqb-whitespace-nowrap hqb-px-4 hqb-py-4 hqb-text-sm hqb-font-semibold hqb-text-gray-900">
                                                    ${formatCurrency(reservation.total_amount)}
                                                    <span className="hqb-mt-1 hqb-block hqb-text-xs hqb-font-normal hqb-text-gray-500">
                                                        Paid: ${formatCurrency(reservation.deposit_paid)}
                                                    </span>
                                                </td>

                                                <td className="hqb-whitespace-nowrap hqb-px-4 hqb-py-4">
                                                    <span className={`hqb-inline-flex hqb-rounded-full hqb-px-2.5 hqb-py-1 hqb-text-xs hqb-font-semibold ${statusClass(status)}`}>
                                                        {status.replace('_', ' ') || 'Unknown'}
                                                    </span>
                                                </td>

                                                <td className="hqb-px-4 hqb-py-4">
                                                    <div className="hqb-flex hqb-flex-wrap hqb-justify-end hqb-gap-2">
                                                        {canEditOrCancel(status) && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    title={t('Edit reservation')}
                                                                    onClick={() => openEditForm(reservation)}
                                                                    disabled={busy}
                                                                    className="hqb-rounded-lg hqb-p-2 hqb-text-blue-600 hover:hqb-bg-blue-50 disabled:hqb-opacity-50"
                                                                >
                                                                    <FaEdit />
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    title={t('Cancel reservation')}
                                                                    onClick={() => handleCancel(reservation)}
                                                                    disabled={busy}
                                                                    className="hqb-rounded-lg hqb-p-2 hqb-text-red-600 hover:hqb-bg-red-50 disabled:hqb-opacity-50"
                                                                >
                                                                    <FaTimes />
                                                                </button>
                                                            </>
                                                        )}

                                                        {canCheckIn(status) && (
                                                            <button
                                                                type="button"
                                                                title={t('Check in')}
                                                                onClick={() => handleCheckIn(reservation)}
                                                                disabled={busy}
                                                                className="hqb-rounded-lg hqb-p-2 hqb-text-green-700 hover:hqb-bg-green-50 disabled:hqb-opacity-50"
                                                            >
                                                                <FaSignInAlt />
                                                            </button>
                                                        )}

                                                        {canCheckOut(status) && (
                                                            <button
                                                                type="button"
                                                                title={t('Check out')}
                                                                onClick={() => handleCheckOut(reservation)}
                                                                disabled={busy}
                                                                className="hqb-rounded-lg hqb-p-2 hqb-text-orange-700 hover:hqb-bg-orange-50 disabled:hqb-opacity-50"
                                                            >
                                                                <FaSignOutAlt />
                                                            </button>
                                                        )}

                                                        {busy && (
                                                            <span className="hqb-self-center hqb-text-xs hqb-text-gray-500">
                                                                Working...
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="hqb-flex hqb-flex-col hqb-justify-between hqb-gap-3 hqb-border-t hqb-border-gray-200 hqb-px-4 hqb-py-3 sm:hqb-flex-row sm:hqb-items-center">
                            <p className="hqb-text-sm hqb-text-gray-500">
                                Showing {filteredReservations.length} of {pagination.total} reservation(s)
                            </p>

                            <div className="hqb-flex hqb-items-center hqb-gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                                    disabled={page <= 1 || loading}
                                    className="hqb-btn-secondary disabled:hqb-cursor-not-allowed disabled:hqb-opacity-50"
                                >
                                    Previous
                                </button>

                                <span className="hqb-text-sm hqb-text-gray-600">
                                    Page {page} of {pagination.totalPages}
                                </span>

                                <button
                                    type="button"
                                    onClick={() => setPage((current) => Math.min(pagination.totalPages, current + 1))}
                                    disabled={page >= pagination.totalPages || loading}
                                    className="hqb-btn-secondary disabled:hqb-cursor-not-allowed disabled:hqb-opacity-50"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Create / edit modal */}
            {showForm && (
                <ReservationForm
                    reservation={selectedReservation}
                    onClose={closeForm}
                    onSuccess={handleFormSuccess}
                />
            )}
        </div>
    );
};

export default ReservationsPage;
