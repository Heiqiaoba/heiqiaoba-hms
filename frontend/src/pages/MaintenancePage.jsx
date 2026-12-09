import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { 
  FaTools, 
  FaPlus, 
  FaClock, 
  FaCheckCircle, 
  FaTimesCircle,
  FaExclamationTriangle,
  FaSearch,
  FaEdit,
  FaTrash,
  FaUser,
  FaCalendar,
  FaArrowRight
} from 'react-icons/fa';
import maintenanceService from '../services/maintenanceService';
import MaintenanceForm from '../components/maintenance/MaintenanceForm';
import { useI18n } from '../i18n';

const MaintenancePage = () => {
    const { t } = useI18n();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingRequest, setEditingRequest] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, [filterStatus]);

  // ✅ FIXED: fetchRequests with better error handling
  const fetchRequests = async () => {
    try {
      setLoading(true);
      
      const response = await maintenanceService.getRequests(filterStatus);
      
      if (response && response.success) {
        setRequests(response.data || []);
      } else {
        console.warn('⚠️ Unexpected response format:', response);
        setRequests([]);
      }
    } catch (error) {
      console.error('❌ Error fetching maintenance requests:', error);
      toast.error(t('Failed to load maintenance requests'));
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this maintenance request?')) return;
    
    try {
      await maintenanceService.deleteRequest(id);
      toast.success(t('Request deleted successfully'));
      await fetchRequests();
    } catch (error) {
      toast.error(t('Failed to delete request'));
    }
  };

  // ✅ FIXED: handleStatusUpdate with better error handling
  const handleStatusUpdate = async (id, newStatus) => {
    try {
      
      const response = await maintenanceService.updateStatus(id, newStatus);
      
      if (response && response.success) {
        toast.success(`Request marked as ${newStatus.replace('_', ' ')}`);
        await fetchRequests();
      } else {
        toast.error(response?.message || 'Failed to update request status');
        console.error('❌ Update failed:', response);
      }
    } catch (error) {
      console.error('❌ Error updating status:', error);
      toast.error(error.message || 'Failed to update request status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      open: 'hqb-bg-red-100 hqb-text-red-800',
      assigned: 'hqb-bg-blue-100 hqb-text-blue-800',
      in_progress: 'hqb-bg-yellow-100 hqb-text-yellow-800',
      completed: 'hqb-bg-green-100 hqb-text-green-800',
      cancelled: 'hqb-bg-gray-100 hqb-text-gray-800'
    };
    return colors[status] || 'hqb-bg-gray-100 hqb-text-gray-800';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'hqb-bg-gray-100 hqb-text-gray-800',
      medium: 'hqb-bg-blue-100 hqb-text-blue-800',
      high: 'hqb-bg-orange-100 hqb-text-orange-800',
      critical: 'hqb-bg-red-100 hqb-text-red-800'
    };
    return colors[priority] || 'hqb-bg-gray-100 hqb-text-gray-800';
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed': return <FaCheckCircle className="hqb-text-green-500" />;
      case 'cancelled': return <FaTimesCircle className="hqb-text-gray-500" />;
      case 'open': return <FaExclamationTriangle className="hqb-text-red-500" />;
      default: return <FaClock className="hqb-text-yellow-500" />;
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      plumbing: '🚿',
      electrical: '💡',
      hvac: '❄️',
      furniture: '🪑',
      bathroom: '🚽',
      internet: '📶',
      appliance: '🔌',
      structural: '🏗️',
      other: '🔧'
    };
    return icons[category] || '🔧';
  };

  // Get the next action for each status
  const getNextAction = (status) => {
    const actions = {
      open: { next: 'assigned', label: 'Assign', color: 'hqb-bg-blue-600 hover:hqb-bg-blue-700' },
      assigned: { next: 'in_progress', label: 'Start', color: 'hqb-bg-yellow-600 hover:hqb-bg-yellow-700' },
      in_progress: { next: 'completed', label: 'Complete', color: 'hqb-bg-green-600 hover:hqb-bg-green-700' },
      completed: null,
      cancelled: null
    };
    return actions[status] || null;
  };

  // Filter requests by search
  const filteredRequests = requests.filter(req => {
    const matchSearch = req.room_number?.includes(search) || 
                        req.description?.toLowerCase().includes(search.toLowerCase()) ||
                        req.category?.includes(search.toLowerCase());
    return matchSearch;
  });

  // Stats
  const stats = {
    total: requests.length,
    open: requests.filter(r => r.status === 'open').length,
    inProgress: requests.filter(r => r.status === 'in_progress' || r.status === 'assigned').length,
    completed: requests.filter(r => r.status === 'completed').length
  };

  return (
    <div>
      {/* Header */}
      <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-justify-between hqb-items-start sm:hqb-items-center hqb-mb-6">
        <div>
          <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{t('maintenance.title')}</h1>
          <p className="hqb-text-gray-600 hqb-mt-1">{t("Manage and track maintenance requests")}</p>
        </div>
        <button 
          onClick={() => {
            setEditingRequest(null);
            setShowForm(true);
          }}
          className="hqb-mt-3 sm:hqb-mt-0 hqb-btn-primary hqb-flex hqb-items-center"
        >
          <FaPlus className="hqb-mr-2" />
          New Request
        </button>
      </div>

      {/* Stats Cards */}
      <div className="hqb-grid hqb-grid-cols-2 sm:hqb-grid-cols-4 hqb-gap-4 hqb-mb-6">
        <div className="hqb-card hqb-bg-white">
          <div className="hqb-flex hqb-items-center hqb-justify-between">
            <div>
              <p className="hqb-text-sm hqb-text-gray-600">{t("Total")}</p>
              <p className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{stats.total}</p>
            </div>
            <div className="hqb-p-3 hqb-bg-gray-100 hqb-rounded-lg">
              <FaTools className="hqb-h-5 hqb-w-5 hqb-text-gray-600" />
            </div>
          </div>
        </div>
        <div className="hqb-card hqb-bg-white">
          <div className="hqb-flex hqb-items-center hqb-justify-between">
            <div>
              <p className="hqb-text-sm hqb-text-gray-600">{t("Open")}</p>
              <p className="hqb-text-2xl hqb-font-bold hqb-text-red-600">{stats.open}</p>
            </div>
            <div className="hqb-p-3 hqb-bg-red-100 hqb-rounded-lg">
              <FaExclamationTriangle className="hqb-h-5 hqb-w-5 hqb-text-red-600" />
            </div>
          </div>
        </div>
        <div className="hqb-card hqb-bg-white">
          <div className="hqb-flex hqb-items-center hqb-justify-between">
            <div>
              <p className="hqb-text-sm hqb-text-gray-600">{t("In Progress")}</p>
              <p className="hqb-text-2xl hqb-font-bold hqb-text-yellow-600">{stats.inProgress}</p>
            </div>
            <div className="hqb-p-3 hqb-bg-yellow-100 hqb-rounded-lg">
              <FaClock className="hqb-h-5 hqb-w-5 hqb-text-yellow-600" />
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
              <FaCheckCircle className="hqb-h-5 hqb-w-5 hqb-text-green-600" />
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
              placeholder={t('Search by room, category, or description...')}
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
              <option value="open">{t("Open")}</option>
              <option value="assigned">{t("Assigned")}</option>
              <option value="in_progress">{t("In Progress")}</option>
              <option value="completed">{t("Completed")}</option>
              <option value="cancelled">{t("Cancelled")}</option>
            </select>
          </div>
          <button 
            onClick={fetchRequests}
            className="hqb-btn-secondary hqb-flex hqb-items-center hqb-gap-2"
          >
            <FaTools className="hqb-h-4 hqb-w-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="hqb-text-center hqb-py-12">
          <div className="hqb-animate-spin hqb-rounded-full hqb-h-10 hqb-w-10 hqb-border-b-2 hqb-border-primary-600 hqb-mx-auto"></div>
          <p className="hqb-mt-3 hqb-text-gray-600">{t("Loading maintenance requests...")}</p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="hqb-card hqb-text-center hqb-py-12">
          <FaTools className="hqb-h-16 hqb-w-16 hqb-text-gray-300 hqb-mx-auto hqb-mb-4" />
          <p className="hqb-text-gray-500 hqb-text-lg">{t("No maintenance requests found")}</p>
          <p className="hqb-text-gray-400 hqb-text-sm">{t("Create a new maintenance request")}</p>
        </div>
      ) : (
        <div className="hqb-space-y-3">
          {filteredRequests.map((request) => {
            const action = getNextAction(request.status);
            return (
              <div key={request.id} className="hqb-card hover:hqb-shadow-lg hqb-transition-shadow hqb-border-l-4 hqb-border-l-transparent hover:hqb-border-l-primary-500">
                <div className="hqb-flex hqb-flex-col sm:hqb-flex-row sm:hqb-items-center hqb-justify-between hqb-gap-4">
                  <div className="hqb-flex hqb-items-start hqb-space-x-4">
                    <div className="hqb-text-2xl">
                      {getCategoryIcon(request.category)}
                    </div>
                    <div>
                      <div className="hqb-flex hqb-items-center hqb-gap-2 hqb-mb-1 hqb-flex-wrap">
                        <h3 className="hqb-font-semibold hqb-text-gray-900">
                          Room {request.room_number}
                        </h3>
                        <span className={`hqb-px-2 hqb-py-0.5 hqb-text-xs hqb-font-medium hqb-rounded-full ${getPriorityColor(request.priority)}`}>
                          {request.priority}
                        </span>
                      </div>
                      <p className="hqb-text-sm hqb-text-gray-600">{request.description}</p>
                      <div className="hqb-flex hqb-flex-wrap hqb-items-center hqb-gap-3 hqb-mt-1 hqb-text-xs hqb-text-gray-500">
                        <span className="hqb-flex hqb-items-center hqb-gap-1">
                          <span className="hqb-capitalize">{request.category}</span>
                        </span>
                        <span>•</span>
                        <span className="hqb-flex hqb-items-center hqb-gap-1">
                          <FaCalendar className="hqb-h-3 hqb-w-3" />
                          {new Date(request.created_at).toLocaleDateString()}
                        </span>
                        {request.assigned_to_name && (
                          <>
                            <span>•</span>
                            <span className="hqb-flex hqb-items-center hqb-gap-1">
                              <FaUser className="hqb-h-3 hqb-w-3" />
                              {request.assigned_to_name}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="hqb-flex hqb-items-center hqb-gap-2 hqb-flex-wrap">
                    {/* Status Badge */}
                    <span className={`hqb-px-3 hqb-py-1 hqb-text-xs hqb-font-medium hqb-rounded-full hqb-flex hqb-items-center hqb-gap-1 ${getStatusColor(request.status)}`}>
                      {getStatusIcon(request.status)}
                      <span className="hqb-capitalize">{request.status.replace('_', ' ')}</span>
                    </span>

                    {/* Quick Action Button */}
                    {action && (
                      <button
                        onClick={() => handleStatusUpdate(request.id, action.next)}
                        className={`${action.color} hqb-text-white hqb-text-xs hqb-py-1 hqb-px-3 hqb-rounded-lg hqb-flex hqb-items-center hqb-gap-1 hqb-transition-colors`}
                        title={action.label}
                      >
                        <FaArrowRight className="hqb-h-2 hqb-w-2" />
                        {action.label}
                      </button>
                    )}

                    {/* Edit Button */}
                    <button
                      onClick={() => {
                        setEditingRequest(request);
                        setShowForm(true);
                      }}
                      className="hqb-p-2 hqb-text-blue-600 hover:hqb-bg-blue-50 hqb-rounded-lg hqb-transition-colors"
                      title={t('Edit')}
                    >
                      <FaEdit />
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDelete(request.id)}
                      className="hqb-p-2 hqb-text-red-600 hover:hqb-bg-red-50 hqb-rounded-lg hqb-transition-colors"
                      title={t('Delete')}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Maintenance Form Modal */}
      {showForm && (
        <MaintenanceForm
          request={editingRequest}
          onClose={() => {
            setShowForm(false);
            setEditingRequest(null);
          }}
          onSuccess={() => {
            setShowForm(false);
            setEditingRequest(null);
            fetchRequests();
          }}
        />
      )}
    </div>
  );
};

export default MaintenancePage;
