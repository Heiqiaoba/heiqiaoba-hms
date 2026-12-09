import api from './api';

const userService = {
    // Get all users
    async getUsers() {
        try {
            const response = await api.get('/settings/users');
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Get staff - ONLY users with maintenance role
    async getStaff() {
        try {
            const response = await api.get('/settings/users');
            if (response.data && response.data.success) {
                // ✅ FILTER: Only show users with 'maintenance' role
                const maintenanceStaff = response.data.data.filter(user => 
                    user.role === 'maintenance'
                );
                return maintenanceStaff; // Return array directly
            }
            
            return [];
        } catch (error) {
            console.error('❌ Error fetching staff:', error);
            return [];
        }
    },

    // Get all staff (including admin and manager for settings)
    async getAllStaff() {
        try {
            const response = await api.get('/settings/users');
            if (response.data && response.data.success) {
                // 所有在职员工（管理员/经理/前台/客房/维修/会计）
                const staff = response.data.data.filter(user =>
                    ['admin', 'manager', 'receptionist', 'housekeeping', 'maintenance', 'accountant'].includes(user.role)
                );
                return staff;
            }
            return [];
        } catch (error) {
            console.error('❌ Error fetching all staff:', error);
            return [];
        }
    }
};

export default userService;
