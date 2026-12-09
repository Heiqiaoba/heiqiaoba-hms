import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaTimes } from 'react-icons/fa';
import maintenanceService from '../../services/maintenanceService';
import roomService from '../../services/roomService';
import userService from '../../services/userService';
import { useI18n } from '../../i18n';

const MaintenanceForm = ({ request, onClose, onSuccess }) => {
    const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [formData, setFormData] = useState({
    room_id: '',
    category: 'plumbing',
    description: '',
    priority: 'medium',
    assigned_to: '',
    status: 'open',
    notes: ''
  });

  useEffect(() => {
    fetchData();
    if (request) {
      setFormData({
        room_id: request.room_id || '',
        category: request.category || 'plumbing',
        description: request.description || '',
        priority: request.priority || 'medium',
        assigned_to: request.assigned_to || '',
        status: request.status || 'open',
        notes: request.notes || ''
      });
    }
  }, [request]);

  const fetchData = async () => {
    try {
      setLoadingData(true);
      
      // Fetch rooms and staff in parallel
      const [roomsRes, staffData] = await Promise.all([
        roomService.getRooms(),
        userService.getStaff()
      ]);

      setRooms(roomsRes.data || []);
      
      // Make sure staff is an array
      const staffArray = Array.isArray(staffData) ? staffData : [];
      setStaff(staffArray);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error(t('Failed to load data'));
      setStaff([]);
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.room_id || !formData.description) {
      toast.error(t('Room and description are required'));
      return;
    }

    setLoading(true);
    try {
      if (request) {
        await maintenanceService.updateRequest(request.id, formData);
        toast.success(t('Request updated successfully'));
      } else {
        await maintenanceService.createRequest(formData);
        toast.success(t('Request created successfully'));
      }
      onSuccess();
    } catch (error) {
      toast.error(error.message || 'Failed to save request');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-overflow-y-auto hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
        <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-md hqb-w-full hqb-p-8 hqb-text-center">
          <div className="hqb-animate-spin hqb-rounded-full hqb-h-10 hqb-w-10 hqb-border-b-2 hqb-border-primary-600 hqb-mx-auto"></div>
          <p className="hqb-mt-4 hqb-text-gray-600">{t("Loading data...")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-overflow-y-auto hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
      <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-md hqb-w-full hqb-max-h-[90vh] hqb-overflow-y-auto">
        <div className="hqb-flex hqb-items-center hqb-justify-between hqb-p-4 hqb-border-b hqb-border-gray-200 hqb-sticky hqb-top-0 hqb-bg-white">
          <h2 className="hqb-text-lg hqb-font-bold hqb-text-gray-900">
            {request ? 'Edit Request' : 'New Maintenance Request'}
          </h2>
          <button onClick={onClose} className="hqb-p-1 hover:hqb-bg-gray-100 hqb-rounded-lg hqb-transition-colors">
            <FaTimes className="hqb-h-5 hqb-w-5 hqb-text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="hqb-p-4 hqb-space-y-4">
          {/* Room Selection */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
              Room <span className="hqb-text-red-500">*</span>
            </label>
            <select
              name="room_id"
              value={formData.room_id}
              onChange={handleChange}
              className="hqb-input-field"
              required
            >
              <option value="">{t("Select Room")}</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  Room {room.room_number} - {room.room_type_name || 'Standard'}
                </option>
              ))}
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
              Category <span className="hqb-text-red-500">*</span>
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="hqb-input-field"
              required
            >
              <option value="plumbing">{t("Plumbing")}</option>
              <option value="electrical">{t("Electrical")}</option>
              <option value="hvac">{t("HVAC")}</option>
              <option value="furniture">{t("Furniture")}</option>
              <option value="bathroom">{t("Bathroom")}</option>
              <option value="internet">{t("Internet")}</option>
              <option value="appliance">{t("Appliance")}</option>
              <option value="structural">{t("Structural")}</option>
              <option value="other">{t("Other")}</option>
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
              Description <span className="hqb-text-red-500">*</span>
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              className="hqb-input-field"
              placeholder={t('Describe the issue...')}
              required
            />
          </div>

          {/* Priority */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
              Priority
            </label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="hqb-input-field"
            >
              <option value="low">{t("Low")}</option>
              <option value="medium">{t("Medium")}</option>
              <option value="high">{t("High")}</option>
              <option value="critical">{t("Critical")}</option>
            </select>
          </div>

          {/* Assign To */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
              Assign To
            </label>
            <select
              name="assigned_to"
              value={formData.assigned_to}
              onChange={handleChange}
              className="hqb-input-field"
            >
              <option value="">{t("Unassigned")}</option>
              {Array.isArray(staff) && staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} {member.role && `(${member.role})`}
                </option>
              ))}
            </select>
            {(!staff || staff.length === 0) && (
              <p className="hqb-text-xs hqb-text-yellow-600 hqb-mt-1">
                No staff available. Add maintenance staff first.
              </p>
            )}
          </div>

          {/* Status */}
          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="hqb-input-field"
            >
              <option value="open">{t("Open")}</option>
              <option value="assigned">{t("Assigned")}</option>
              <option value="in_progress">{t("In Progress")}</option>
              <option value="completed">{t("Completed")}</option>
              <option value="cancelled">{t("Cancelled")}</option>
            </select>
          </div>

          {/* Notes */}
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
              placeholder={t('Additional notes...')}
            />
          </div>

          {/* Submit */}
          <div className="hqb-flex hqb-justify-end hqb-gap-3 hqb-pt-4 hqb-border-t hqb-border-gray-200">
            <button type="button" onClick={onClose} className="hqb-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="hqb-btn-primary">
              {loading ? 'Saving...' : (request ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MaintenanceForm;
