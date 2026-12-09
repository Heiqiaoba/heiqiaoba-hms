import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { 
  FaBroom, 
  FaCheckCircle, 
  FaClock, 
  FaUser, 
  FaPlus, 
  FaSearch,
  FaExclamationTriangle,
  FaUserCheck,
  FaEdit,
  FaTrash,
  FaArrowRight
} from 'react-icons/fa';
import housekeepingService from '../services/housekeepingService';
import TaskForm from '../components/housekeeping/TaskForm';
import { useI18n } from '../i18n';

const HousekeepingPage = () => {
    const { t } = useI18n();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, [filterStatus]);

  // ✅ FIXED: fetchTasks with better error handling
  const fetchTasks = async () => {
    try {
      setLoading(true);
      
      const response = await housekeepingService.getTasks(filterStatus);
      
      if (response && response.success) {
        setTasks(response.data || []);
      } else {
        console.warn('⚠️ Unexpected response format:', response);
        setTasks([]);
      }
    } catch (error) {
      console.error('❌ Error fetching housekeeping tasks:', error);
      toast.error(t('Failed to load housekeeping tasks'));
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await housekeepingService.deleteTask(id);
      toast.success(t('Task deleted successfully'));
      await fetchTasks();
    } catch (error) {
      toast.error(t('Failed to delete task'));
    }
  };

  // ✅ FIXED: handleStatusUpdate with better error handling
  const handleStatusUpdate = async (id, newStatus) => {
    try {
      
      const response = await housekeepingService.updateTask(id, { status: newStatus });
      
      if (response && response.success) {
        toast.success(`Task marked as ${newStatus}`);
        await fetchTasks();
      } else {
        toast.error(response?.message || 'Failed to update task status');
        console.error('❌ Update failed:', response);
      }
    } catch (error) {
      console.error('❌ Error updating status:', error);
      toast.error(error.message || 'Failed to update task status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'hqb-bg-yellow-100 hqb-text-yellow-800',
      assigned: 'hqb-bg-blue-100 hqb-text-blue-800',
      cleaning: 'hqb-bg-purple-100 hqb-text-purple-800',
      completed: 'hqb-bg-green-100 hqb-text-green-800',
      inspected: 'hqb-bg-indigo-100 hqb-text-indigo-800'
    };
    return colors[status] || 'hqb-bg-gray-100 hqb-text-gray-800';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'hqb-bg-gray-100 hqb-text-gray-800',
      normal: 'hqb-bg-blue-100 hqb-text-blue-800',
      high: 'hqb-bg-orange-100 hqb-text-orange-800',
      urgent: 'hqb-bg-red-100 hqb-text-red-800'
    };
    return colors[priority] || 'hqb-bg-gray-100 hqb-text-gray-800';
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed': return <FaCheckCircle className="hqb-text-green-500" />;
      case 'assigned': return <FaUserCheck className="hqb-text-blue-500" />;
      case 'cleaning': return <FaBroom className="hqb-text-purple-500" />;
      default: return <FaClock className="hqb-text-yellow-500" />;
    }
  };

  // Get the next action for each status
  const getNextAction = (status) => {
    const actions = {
      pending: { next: 'assigned', label: 'Assign', color: 'hqb-bg-blue-600 hover:hqb-bg-blue-700' },
      assigned: { next: 'cleaning', label: 'Start', color: 'hqb-bg-purple-600 hover:hqb-bg-purple-700' },
      cleaning: { next: 'completed', label: 'Complete', color: 'hqb-bg-green-600 hover:hqb-bg-green-700' },
      completed: { next: 'inspected', label: 'Inspect', color: 'hqb-bg-indigo-600 hover:hqb-bg-indigo-700' },
      inspected: null,
    };
    return actions[status] || null;
  };

  // Filter tasks by search
  const filteredTasks = tasks.filter(task => {
    const matchSearch = task.room_number?.includes(search) || 
                        task.assigned_to_name?.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  // Stats
  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    inProgress: tasks.filter(t => t.status === 'assigned' || t.status === 'cleaning').length,
    completed: tasks.filter(t => t.status === 'completed' || t.status === 'inspected').length
  };

  return (
    <div>
      {/* Header */}
      <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-justify-between hqb-items-start sm:hqb-items-center hqb-mb-6">
        <div>
          <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{t('housekeeping.title')}</h1>
          <p className="hqb-text-gray-600 hqb-mt-1">{t("Manage cleaning tasks and assignments")}</p>
        </div>
        <button 
          onClick={() => {
            setEditingTask(null);
            setShowForm(true);
          }}
          className="hqb-mt-3 sm:hqb-mt-0 hqb-btn-primary hqb-flex hqb-items-center"
        >
          <FaPlus className="hqb-mr-2" />
          New Task
        </button>
      </div>

      {/* Stats Cards */}
      <div className="hqb-grid hqb-grid-cols-2 sm:hqb-grid-cols-4 hqb-gap-4 hqb-mb-6">
        <div className="hqb-card hqb-bg-white">
          <div className="hqb-flex hqb-items-center hqb-justify-between">
            <div>
              <p className="hqb-text-sm hqb-text-gray-600">{t("Total Tasks")}</p>
              <p className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{stats.total}</p>
            </div>
            <div className="hqb-p-3 hqb-bg-gray-100 hqb-rounded-lg">
              <FaBroom className="hqb-h-5 hqb-w-5 hqb-text-gray-600" />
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
              <FaClock className="hqb-h-5 hqb-w-5 hqb-text-yellow-600" />
            </div>
          </div>
        </div>
        <div className="hqb-card hqb-bg-white">
          <div className="hqb-flex hqb-items-center hqb-justify-between">
            <div>
              <p className="hqb-text-sm hqb-text-gray-600">{t("In Progress")}</p>
              <p className="hqb-text-2xl hqb-font-bold hqb-text-purple-600">{stats.inProgress}</p>
            </div>
            <div className="hqb-p-3 hqb-bg-purple-100 hqb-rounded-lg">
              <FaBroom className="hqb-h-5 hqb-w-5 hqb-text-purple-600" />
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
              placeholder={t('Search by room number or staff...')}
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
              <option value="pending">{t("Pending")}</option>
              <option value="assigned">{t("Assigned")}</option>
              <option value="cleaning">{t("Cleaning")}</option>
              <option value="completed">{t("Completed")}</option>
              <option value="inspected">{t("Inspected")}</option>
            </select>
          </div>
          <button 
            onClick={fetchTasks}
            className="hqb-btn-secondary"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Tasks List */}
      {loading ? (
        <div className="hqb-text-center hqb-py-12">
          <div className="hqb-animate-spin hqb-rounded-full hqb-h-10 hqb-w-10 hqb-border-b-2 hqb-border-primary-600 hqb-mx-auto"></div>
          <p className="hqb-mt-3 hqb-text-gray-600">{t("Loading tasks...")}</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="hqb-card hqb-text-center hqb-py-12">
          <FaBroom className="hqb-h-16 hqb-w-16 hqb-text-gray-300 hqb-mx-auto hqb-mb-4" />
          <p className="hqb-text-gray-500 hqb-text-lg">{t("No housekeeping tasks")}</p>
          <p className="hqb-text-gray-400 hqb-text-sm">{t("Create a new task or wait for checkouts")}</p>
        </div>
      ) : (
        <div className="hqb-space-y-3">
          {filteredTasks.map((task) => {
            const action = getNextAction(task.status);
            return (
              <div key={task.id} className="hqb-card hover:hqb-shadow-lg hqb-transition-shadow hqb-border-l-4 hqb-border-l-transparent hover:hqb-border-l-primary-500">
                <div className="hqb-flex hqb-flex-col sm:hqb-flex-row sm:hqb-items-center hqb-justify-between hqb-gap-4">
                  <div className="hqb-flex hqb-items-start hqb-space-x-4">
                    <div className="hqb-text-2xl">
                      {getStatusIcon(task.status)}
                    </div>
                    <div>
                      <div className="hqb-flex hqb-items-center hqb-gap-2 hqb-mb-1 hqb-flex-wrap">
                        <h3 className="hqb-font-semibold hqb-text-gray-900">
                          Room {task.room_number}
                        </h3>
                        <span className={`hqb-px-2 hqb-py-0.5 hqb-text-xs hqb-font-medium hqb-rounded-full ${getPriorityColor(task.priority)}`}>
                          {task.priority || t('Normal')}
                        </span>
                      </div>
                      <div className="hqb-flex hqb-flex-wrap hqb-items-center hqb-gap-3 hqb-text-xs hqb-text-gray-500">
                        <span>{new Date(task.created_at).toLocaleDateString()}</span>
                        {task.assigned_to_name ? (
                          <span className="hqb-flex hqb-items-center hqb-gap-1">
                            <FaUser className="hqb-h-3 hqb-w-3" />
                            {task.assigned_to_name}
                          </span>
                        ) : (
                          <span className="hqb-text-yellow-600">{t("Unassigned")}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="hqb-flex hqb-items-center hqb-gap-2 hqb-flex-wrap">
                    {/* Status Badge */}
                    <span className={`hqb-px-3 hqb-py-1 hqb-text-xs hqb-font-medium hqb-rounded-full hqb-flex hqb-items-center hqb-gap-1 ${getStatusColor(task.status)}`}>
                      {getStatusIcon(task.status)}
                      <span className="hqb-capitalize">{task.status}</span>
                    </span>

                    {/* Quick Action Button */}
                    {action && (
                      <button
                        onClick={() => handleStatusUpdate(task.id, action.next)}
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
                        setEditingTask(task);
                        setShowForm(true);
                      }}
                      className="hqb-p-2 hqb-text-blue-600 hover:hqb-bg-blue-50 hqb-rounded-lg hqb-transition-colors"
                      title={t('Edit')}
                    >
                      <FaEdit />
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDelete(task.id)}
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

      {/* Task Form Modal */}
      {showForm && (
        <TaskForm
          task={editingTask}
          onClose={() => {
            setShowForm(false);
            setEditingTask(null);
          }}
          onSuccess={() => {
            setShowForm(false);
            setEditingTask(null);
            fetchTasks();
          }}
        />
      )}
    </div>
  );
};

export default HousekeepingPage;
