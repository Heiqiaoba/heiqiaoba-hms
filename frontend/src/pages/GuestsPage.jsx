import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaPlus, FaSearch, FaEdit, FaTrash, FaEye, FaDownload } from 'react-icons/fa';
import { exportCsv } from '../utils/csv';
import guestService from '../services/guestService';
import GuestForm from '../components/guests/GuestForm';
import { useI18n } from '../i18n';

const GuestsPage = () => {
    const { t } = useI18n();
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  useEffect(() => {
    fetchGuests();
  }, [pagination.page, search]);

  const fetchGuests = async () => {
    try {
      setLoading(true);
      const response = await guestService.getGuests(pagination.page, pagination.limit, search);
      setGuests(response.data || []);
      if (response.pagination) {
        setPagination(prev => ({
          ...prev,
          total: response.pagination.total,
          totalPages: response.pagination.totalPages
        }));
      }
    } catch (error) {
      toast.error(t('Failed to load guests'));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this guest?')) return;
    
    try {
      await guestService.deleteGuest(id);
      toast.success(t('Guest deleted successfully'));
      fetchGuests();
    } catch (error) {
      toast.error(t('Failed to delete guest'));
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchGuests();
  };

  return (
    <div>
      {/* Header */}
      <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-justify-between hqb-items-start sm:hqb-items-center hqb-mb-6">
        <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{t('guests.title')}</h1>
        <div className="hqb-flex hqb-gap-2 hqb-mt-3 sm:hqb-mt-0">
          <button
            onClick={() => exportCsv(guests, [
              { key: 'id', label: t('ID') },
              { key: 'first_name', label: 'First Name' },
              { key: 'last_name', label: 'Last Name' },
              { key: 'email', label: t('Email') },
              { key: 'phone', label: t('Phone') },
              { key: 'total_stays', label: t('Total Stays') },
              { key: 'total_spent', label: t('Total Spent') }
            ], 'HeiQiaoBa-HMS-guests.csv')}
            className="hqb-btn-secondary hqb-flex hqb-items-center"
          >
            <FaDownload className="hqb-mr-2" />
            Export CSV
          </button>
          <button
            onClick={() => {
              setEditingGuest(null);
              setShowForm(true);
            }}
            className="hqb-btn-primary hqb-flex hqb-items-center"
          >
            <FaPlus className="hqb-mr-2" />
            Add Guest
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="hqb-card hqb-mb-6">
        <form onSubmit={handleSearch} className="hqb-flex hqb-gap-3">
          <div className="hqb-flex-1 hqb-relative">
            <FaSearch className="hqb-absolute hqb-left-3 hqb-top-1/2 hqb-transform hqb--translate-y-1/2 hqb-text-gray-400" />
            <input
              type="text"
              placeholder={t('Search by name, email, or phone...')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="hqb-input-field hqb-pl-10"
            />
          </div>
          <button type="submit" className="hqb-btn-primary">
            Search
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="hqb-card hqb-overflow-x-auto">
        {loading ? (
          <div className="hqb-text-center hqb-py-8">{t("Loading...")}</div>
        ) : guests.length === 0 ? (
          <div className="hqb-text-center hqb-py-8 hqb-text-gray-500">{t("No guests found")}</div>
        ) : (
          <>
            <table className="hqb-w-full">
              <thead>
                <tr className="hqb-border-b hqb-border-gray-200">
                  <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Name")}</th>
                  <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Email")}</th>
                  <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Phone")}</th>
                  <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Stays")}</th>
                  <th className="hqb-text-right hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Actions")}</th>
                </tr>
              </thead>
              <tbody>
                {guests.map((guest) => (
                  <tr key={guest.id} className="hqb-border-b hqb-border-gray-100 hover:hqb-bg-gray-50 hqb-transition-colors">
                    <td className="hqb-py-3 hqb-px-4">
                      <div>
                        <p className="hqb-font-medium hqb-text-gray-900">
                          {guest.first_name} {guest.last_name}
                        </p>
                        <p className="hqb-text-xs hqb-text-gray-500">{guest.id_type}: {guest.id_number}</p>
                      </div>
                    </td>
                    <td className="hqb-py-3 hqb-px-4 hqb-text-gray-600">{guest.email || '-'}</td>
                    <td className="hqb-py-3 hqb-px-4 hqb-text-gray-600">{guest.phone}</td>
                    <td className="hqb-py-3 hqb-px-4">
                      <span className="hqb-px-2 hqb-py-1 hqb-bg-primary-100 hqb-text-primary-700 hqb-rounded-full hqb-text-xs hqb-font-medium">
                        {guest.total_stays || 0} stays
                      </span>
                    </td>
                    <td className="hqb-py-3 hqb-px-4 hqb-text-right">
                      <div className="hqb-flex hqb-items-center hqb-justify-end hqb-gap-2">
                        <button
                          onClick={() => {
                            setEditingGuest(guest);
                            setShowForm(true);
                          }}
                          className="hqb-p-2 hqb-text-blue-600 hover:hqb-bg-blue-50 hqb-rounded-lg hqb-transition-colors"
                          title={t('Edit')}
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(guest.id)}
                          className="hqb-p-2 hqb-text-red-600 hover:hqb-bg-red-50 hqb-rounded-lg hqb-transition-colors"
                          title={t('Delete')}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="hqb-flex hqb-justify-between hqb-items-center hqb-mt-4 hqb-pt-4 hqb-border-t hqb-border-gray-200">
                <p className="hqb-text-sm hqb-text-gray-600">
                  Showing {guests.length} of {pagination.total} guests
                </p>
                <div className="hqb-flex hqb-gap-2">
                  <button
                    onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                    disabled={pagination.page === 1}
                    className="hqb-px-3 hqb-py-1 hqb-border hqb-border-gray-300 hqb-rounded-lg disabled:hqb-opacity-50 hover:hqb-bg-gray-50 hqb-transition-colors"
                  >
                    Previous
                  </button>
                  <span className="hqb-px-3 hqb-py-1 hqb-bg-primary-600 hqb-text-white hqb-rounded-lg">
                    {pagination.page}
                  </span>
                  <button
                    onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.totalPages, prev.page + 1) }))}
                    disabled={pagination.page === pagination.totalPages}
                    className="hqb-px-3 hqb-py-1 hqb-border hqb-border-gray-300 hqb-rounded-lg disabled:hqb-opacity-50 hover:hqb-bg-gray-50 hqb-transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Guest Form Modal */}
      {showForm && (
        <GuestForm
          guest={editingGuest}
          onClose={() => {
            setShowForm(false);
            setEditingGuest(null);
          }}
          onSuccess={() => {
            setShowForm(false);
            setEditingGuest(null);
            fetchGuests();
          }}
        />
      )}
    </div>
  );
};

export default GuestsPage;
