import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaTimes } from 'react-icons/fa';
import housekeepingService from '../../services/housekeepingService';
import roomService from '../../services/roomService';
import userService from '../../services/userService';
import { useI18n } from '../../i18n';

const TaskForm = ({ task, onClose, onSuccess }) => {
    const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [staff, setStaff] = useState([]);
  const [formData, setFormData] = useState({
    room_id: '',
    assigned_to: '',
    priority: 'normal',
    status: 'pending',
    notes: ''
  });

  useEffect(() => {
    fetchRooms();
    fetchStaff();
    if (task) {
      setFormData({
        room_id: task.room_id || '',
        assigned_to: task.assigned_to || '',
        priority: task.priority || 'normal',
        status: task.status || 'pending',
        notes: task.notes || ''
      });
    }
  }, [task]);

  const fetchRooms = async () => {
    try {
      const response = await roomService.getRooms();
      setRooms(response.data || []);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    }
  };

  const fetchStaff = async () => {
    try {
      // 从后端读取真实员工（管理员/经理/维修/客房等角色），不再使用硬编码演示账号
      const members = await userService.getAllStaff();
      setStaff(members || []);
    } catch (error) {
      console.error('Error fetching staff:', error);
      setStaff([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.room_id) {
      toast.error(t('Please select a room'));
      return;
    }

    setLoading(true);
    try {
      if (task) {
        await housekeepingService.updateTask(task.id, formData);
        toast.success(t('Task updated successfully'));
      } else {
        await housekeepingService.createTask(formData);
        toast.success(t('Task created successfully'));
      }
      onSuccess();
    } catch (error) {
      toast.error(error.message || 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-overflow-y-auto hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
      <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-md hqb-w-full hqb-max-h-[90vh] hqb-overflow-y-auto">
        <div className="hqb-flex hqb-items-center hqb-justify-between hqb-p-4 hqb-border-b hqb-border-gray-200 hqb-sticky hqb-top-0 hqb-bg-white">
          <h2 className="hqb-text-lg hqb-font-bold hqb-text-gray-900">
            {task ? 'Edit Task' : 'New Housekeeping Task'}
          </h2>
          <button onClick={onClose} className="hqb-p-1 hover:hqb-bg-gray-100 hqb-rounded-lg hqb-transition-colors">
            <FaTimes className="hqb-h-5 hqb-w-5 hqb-text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="hqb-p-4 hqb-space-y-4">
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
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>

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
              <option value="normal">{t("Normal")}</option>
              <option value="high">{t("High")}</option>
              <option value="urgent">{t("Urgent")}</option>
            </select>
          </div>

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
              <option value="pending">{t("Pending")}</option>
              <option value="assigned">{t("Assigned")}</option>
              <option value="cleaning">{t("Cleaning")}</option>
              <option value="completed">{t("Completed")}</option>
              <option value="inspected">{t("Inspected")}</option>
            </select>
          </div>

          <div>
            <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="3"
              className="hqb-input-field"
              placeholder={t('Add any special instructions...')}
            />
          </div>

          <div className="hqb-flex hqb-justify-end hqb-gap-3 hqb-pt-4 hqb-border-t hqb-border-gray-200">
            <button type="button" onClick={onClose} className="hqb-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="hqb-btn-primary">
              {loading ? 'Saving...' : (task ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
