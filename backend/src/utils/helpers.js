// ============================================
// HELPER FUNCTIONS
// ============================================

// Validate email format
const isValidEmail = (email) => {
    if (!email) return false;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};

module.exports = {
    isValidEmail
};
