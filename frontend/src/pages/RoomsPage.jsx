import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaBed } from 'react-icons/fa';
import roomService from '../services/roomService';
import RoomForm from '../components/rooms/RoomForm';
import { useI18n } from '../i18n';

const RoomsPage = () => {
    const { t } = useI18n();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);

  useEffect(() => {
    fetchRooms();
  }, []);

  // ✅ FIXED: Better error handling and logging
  const fetchRooms = async () => {
    try {
      setLoading(true);
      
      const response = await roomService.getRooms();
      
      // Check if response has data
      if (response && response.success === true) {
        setRooms(response.data || []);
      } else if (response && response.data) {
        setRooms(response.data);
      } else {
        console.warn('⚠️ Unexpected response format:', response);
        setRooms([]);
      }
    } catch (error) {
      console.error('❌ Error fetching rooms:', error);
      
      // Show specific error message to user
      if (error.response) {
        // Server responded with error
        const status = error.response.status;
        const message = error.response.data?.message || 'Unknown error';
        toast.error(`Server error (${status}): ${message}`);
      } else if (error.request) {
        // Request was made but no response
        toast.error(t('Cannot connect to server. Is backend running?'));
      } else {
        toast.error(error.message || 'Failed to load rooms');
      }
      
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  // ✅ FIXED: Delete handler
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this room?')) return;
    
    try {
      await roomService.deleteRoom(id);
      toast.success(t('Room deleted successfully'));
      await fetchRooms(); // Refresh the list
    } catch (error) {
      console.error('❌ Error deleting room:', error);
      toast.error(error.message || 'Failed to delete room');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      available: 'hqb-bg-green-100 hqb-text-green-800',
      reserved: 'hqb-bg-blue-100 hqb-text-blue-800',
      occupied: 'hqb-bg-yellow-100 hqb-text-yellow-800',
      dirty: 'hqb-bg-orange-100 hqb-text-orange-800',
      cleaning: 'hqb-bg-purple-100 hqb-text-purple-800',
      maintenance: 'hqb-bg-red-100 hqb-text-red-800',
      out_of_service: 'hqb-bg-gray-100 hqb-text-gray-800'
    };
    return colors[status] || 'hqb-bg-gray-100 hqb-text-gray-800';
  };

  return (
    <div>
      {/* Header */}
      <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-justify-between hqb-items-start sm:hqb-items-center hqb-mb-6">
        <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{t('rooms.title')}</h1>
        <button
          onClick={() => {
            setEditingRoom(null);
            setShowForm(true);
          }}
          className="hqb-mt-3 sm:hqb-mt-0 hqb-btn-primary hqb-flex hqb-items-center"
        >
          <FaPlus className="hqb-mr-2" />
          Add Room
        </button>
      </div>

      {/* Room Grid */}
      {loading ? (
        <div className="hqb-text-center hqb-py-8">
          <div className="hqb-animate-spin hqb-rounded-full hqb-h-8 hqb-w-8 hqb-border-b-2 hqb-border-primary-600 hqb-mx-auto"></div>
          <p className="hqb-mt-2 hqb-text-gray-600">{t("Loading rooms...")}</p>
        </div>
      ) : rooms.length === 0 ? (
        <div className="hqb-card hqb-text-center hqb-py-8">
          <FaBed className="hqb-h-12 hqb-w-12 hqb-text-gray-400 hqb-mx-auto hqb-mb-4" />
          <p className="hqb-text-gray-500">{t("No rooms found. Add your first room!")}</p>
          <button
            onClick={() => {
              setEditingRoom(null);
              setShowForm(true);
            }}
            className="hqb-mt-4 hqb-btn-primary"
          >
            <FaPlus className="hqb-inline hqb-mr-2" />
            Add Room
          </button>
        </div>
      ) : (
        <div className="hqb-grid hqb-grid-cols-1 sm:hqb-grid-cols-2 lg:hqb-grid-cols-3 xl:hqb-grid-cols-4 hqb-gap-4">
          {rooms.map((room) => (
            <div key={room.id} className="hqb-card hover:hqb-shadow-lg hqb-transition-all hqb-duration-300">
              {room.image_url && (
                <img
                  src={room.image_url}
                  alt={`Room ${room.room_number}`}
                  className="hqb-w-full hqb-h-40 hqb-object-cover hqb-rounded-lg hqb-mb-3"
                  loading="lazy"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              )}
              <div className="hqb-flex hqb-justify-between hqb-items-start hqb-mb-3">
                <div>
                  <p className="hqb-text-lg hqb-font-bold hqb-text-gray-900">Room {room.room_number}</p>
                  <p className="hqb-text-sm hqb-text-gray-600">{room.room_type_name || 'Standard'}</p>
                </div>
                <span className={`hqb-px-2 hqb-py-1 hqb-text-xs hqb-font-medium hqb-rounded-full ${getStatusColor(room.status)}`}>
                  {room.status || t('Available')}
                </span>
              </div>
              
              <div className="hqb-space-y-2 hqb-text-sm hqb-text-gray-600">
                <p>Floor: {room.floor || 1}</p>
                <p>Building: {room.building || t('Main')}</p>
                {room.price_override && (
                  <p className="hqb-text-primary-600 hqb-font-semibold">${room.price_override}/night</p>
                )}
              </div>

              <div className="hqb-mt-4 hqb-flex hqb-justify-end hqb-gap-2 hqb-border-t hqb-border-gray-100 hqb-pt-3">
                <button
                  onClick={() => {
                    setEditingRoom(room);
                    setShowForm(true);
                  }}
                  className="hqb-p-2 hqb-text-blue-600 hover:hqb-bg-blue-50 hqb-rounded-lg hqb-transition-colors"
                  title={t('Edit')}
                >
                  <FaEdit />
                </button>
                <button
                  onClick={() => handleDelete(room.id)}
                  className="hqb-p-2 hqb-text-red-600 hover:hqb-bg-red-50 hqb-rounded-lg hqb-transition-colors"
                  title={t('Delete')}
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Room Form Modal */}
      {showForm && (
        <RoomForm
          room={editingRoom}
          onClose={() => {
            setShowForm(false);
            setEditingRoom(null);
          }}
          onSuccess={async () => {
            setShowForm(false);
            setEditingRoom(null);
            await fetchRooms(); // Refresh after success
          }}
        />
      )}
    </div>
  );
};

export default RoomsPage;
