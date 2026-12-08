// ============================================
// VALIDATORS（仅保留仍被引用的校验函数）
// ============================================

const { isValidEmail } = require('./helpers');

// 密码强度：至少 8 位，且包含大写、小写、数字与特殊字符
const isStrongPassword = (password) => {
    if (typeof password !== 'string' || password.length < 8) return false;
    return /[a-z]/.test(password) && /[A-Z]/.test(password)
        && /\d/.test(password) && /[^A-Za-z0-9]/.test(password);
};

// 本地手机号：以 09 开头，共 10 位
const isValidEthiopianPhone = (phone) => {
    if (!phone) return false;
    const cleaned = phone.replace(/[\s\-()]/g, '');
    return /^09\d{8}$/.test(cleaned);
};

// Validate Guest Data
const validateGuest = (data) => {
    const errors = [];

    if (!data.first_name || data.first_name.length < 2) {
        errors.push('First name is required (minimum 2 characters)');
    }
    if (!data.last_name || data.last_name.length < 2) {
        errors.push('Last name is required (minimum 2 characters)');
    }
    if (!data.phone) {
        errors.push('Phone number is required');
    } else if (!isValidEthiopianPhone(data.phone)) {
        errors.push('Phone number must start with 09 and be 10 digits (e.g., 0912345678)');
    }
    if (!data.email) {
        errors.push('Email is required');
    } else if (!isValidEmail(data.email)) {
        errors.push('Invalid email format');
    }
    if (data.date_of_birth) {
        const dob = new Date(data.date_of_birth);
        if (isNaN(dob.getTime())) {
            errors.push('Invalid date of birth');
        }
    }

    return { isValid: errors.length === 0, errors };
};

// Validate Room Data
const validateRoom = (data) => {
    const errors = [];

    if (!data.room_number) {
        errors.push('Room number is required');
    }
    if (!data.room_type_id) {
        errors.push('Room type is required');
    }
    if (data.price_override && parseFloat(data.price_override) < 0) {
        errors.push('Price override cannot be negative');
    }
    const validStatuses = ['available', 'reserved', 'occupied', 'dirty', 'cleaning', 'maintenance', 'out_of_service'];
    if (data.status && !validStatuses.includes(data.status)) {
        errors.push('Invalid room status');
    }

    return { isValid: errors.length === 0, errors };
};

module.exports = {
    validateGuest,
    validateRoom,
    isValidEthiopianPhone,
    isValidEmail,
    isStrongPassword
};
