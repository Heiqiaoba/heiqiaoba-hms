// ============================================
// HELPER FUNCTIONS
// ============================================
const crypto = require('crypto');

// 生成带可选前缀的唯一 ID（密码学安全，可用于令牌/邀请码等场景）
const generateId = (prefix = '') => {
    return `${prefix}${crypto.randomUUID()}`.toUpperCase();
};

// Validate email format
const isValidEmail = (email) => {
    if (!email) return false;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};

module.exports = {
    generateId,
    isValidEmail
};
