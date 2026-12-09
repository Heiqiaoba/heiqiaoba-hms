import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaTimes } from 'react-icons/fa';
import roomService from '../../services/roomService';
import { useI18n } from '../../i18n';

const RoomForm = ({ room, onClose, onSuccess }) => {
    const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [roomTypes, setRoomTypes] = useState([]);
  const [formData, setFormData] = useState({
    room_number: '',
    image_url: '',
    room_type_id: '',
    floor: 1,
    building: t('Main'),
    status: 'available',
    housekeeping_status: 'clean',
    price_override: '',
    amenities: '',
    notes: ''
  });

  useEffect(() => {
    fetchRoomTypes();
    if (room) {
      setFormData({
        room_number: room.room_number || '',
        image_url: room.image_url || '',
        room_type_id: room.room_type_id || '',
        floor: room.floor || 1,
        building: room.building || t('Main'),
        status: room.status || 'available',
        housekeeping_status: room.housekeeping_status || 'clean',
        price_override: room.price_override || '',
        amenities: room.amenities || '',
        notes: room.notes || ''
      });
    }
  }, [room]);

  const fetchRoomTypes = async () => {
    try {
      const response = await roomService.getRoomTypes();
      setRoomTypes(response.data || []);
    } catch (error) {
      console.error('Error fetching room types:', error);
      toast.error(t('Failed to load room types'));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.room_number || !formData.room_type_id) {
      toast.error(t('Room number and room type are required'));
      return;
    }

    setLoading(true);
    try {
      const data = {
        ...formData,
        price_override: formData.price_override ? parseFloat(formData.price_override) : null
      };

      if (room) {
        await roomService.updateRoom(room.id, data);
        toast.success(t('Room updated successfully'));
      } else {
        await roomService.createRoom(data);
        toast.success(t('Room created successfully'));
      }
      onSuccess();
    } catch (error) {
      toast.error(error.message || 'Failed to save room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-overflow-y-auto hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
      <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-2xl hqb-w-full hqb-max-h-[90vh] hqb-overflow-y-auto">
        <div className="hqb-sticky hqb-top-0 hqb-bg-white hqb-border-b hqb-border-gray-200 hqb-px-6 hqb-py-4 hqb-flex hqb-justify-between hqb-items-center">
          <h2 className="hqb-text-xl hqb-font-bold hqb-text-gray-900">
            {room ? 'Edit Room' : 'Add New Room'}
          </h2>
          <button onClick={onClose} className="hqb-p-2 hover:hqb-bg-gray-100 hqb-rounded-lg hqb-transition-colors">
            <FaTimes className="hqb-h-5 hqb-w-5 hqb-text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="hqb-p-6">
          <div className="hqb-grid hqb-grid-cols-1 md:hqb-grid-cols-2 hqb-gap-4">
            <div>
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                Room Number <span className="hqb-text-red-500">*</span>
              </label>
              <input
                type="text"
                name="room_number"
                value={formData.room_number}
                onChange={handleChange}
                className="hqb-input-field"
                placeholder="101"
                required
              />
            </div>

            <div>
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                Image URL
              </label>
              <input
                type="text"
                name="image_url"
                value={formData.image_url}
                onChange={handleChange}
                className="hqb-input-field"
                placeholder="https://example.com/room.jpg"
              />
            </div>

            <div>
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                Room Type <span className="hqb-text-red-500">*</span>
              </label>
              <select
                name="room_type_id"
                value={formData.room_type_id}
                onChange={handleChange}
                className="hqb-input-field"
                required
              >
                <option value="">{t("Select Room Type")}</option>
                {roomTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name} - ${type.base_price}/night
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Floor")}</label>
              <input
                type="number"
                name="floor"
                value={formData.floor}
                onChange={handleChange}
                className="hqb-input-field"
                min="1"
              />
            </div>

            <div>
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Building")}</label>
              <input
                type="text"
                name="building"
                value={formData.building}
                onChange={handleChange}
                className="hqb-input-field"
                placeholder={t('Main')}
              />
            </div>

            <div>
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Status")}</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="hqb-input-field"
              >
                <option value="available">{t("Available")}</option>
                <option value="reserved">{t("Reserved")}</option>
                <option value="occupied">{t("Occupied")}</option>
                <option value="dirty">{t("Dirty")}</option>
                <option value="cleaning">{t("Cleaning")}</option>
                <option value="maintenance">{t("Maintenance")}</option>
                <option value="out_of_service">{t("Out of Service")}</option>
              </select>
            </div>

            <div>
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Housekeeping Status")}</label>
              <select
                name="housekeeping_status"
                value={formData.housekeeping_status}
                onChange={handleChange}
                className="hqb-input-field"
              >
                <option value="clean">{t("Clean")}</option>
                <option value="dirty">{t("Dirty")}</option>
                <option value="cleaning">{t("Cleaning")}</option>
                <option value="inspected">{t("Inspected")}</option>
              </select>
            </div>

            <div>
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Price Override")}</label>
              <input
                type="number"
                name="price_override"
                value={formData.price_override}
                onChange={handleChange}
                className="hqb-input-field"
                placeholder={t('Leave empty to use default')}
                step="0.01"
              />
            </div>

            <div className="md:hqb-col-span-2">
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Amenities")}</label>
              <input
                type="text"
                name="amenities"
                value={formData.amenities}
                onChange={handleChange}
                className="hqb-input-field"
                placeholder={t('TV, WiFi, AC, etc.')}
              />
            </div>

            <div className="md:hqb-col-span-2">
              <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Notes")}</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="2"
                className="hqb-input-field"
                placeholder={t('Any special notes about this room')}
              />
            </div>
          </div>

          <div className="hqb-mt-6 hqb-flex hqb-justify-end hqb-gap-3 hqb-border-t hqb-border-gray-200 hqb-pt-6">
            <button type="button" onClick={onClose} className="hqb-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="hqb-btn-primary">
              {loading ? 'Saving...' : (room ? 'Update Room' : 'Create Room')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoomForm;
