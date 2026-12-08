const { pool } = require('../config/db');
const { verifyStaffToken: verifyStaffJwt, verifyGuestToken: verifyGuestJwt } = require('../utils/token');

// ============================================
// 令牌提取与错误处理
// ============================================
function extractToken(req) {
    return req.headers.authorization?.split(' ')[1];
}

function authError(res, status, message) {
    return res.status(status).json({ success: false, message });
}

function handleJwtError(res, error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
        return authError(res, 401, 'Invalid token');
    }
    if (error.name === 'TokenExpiredError') {
        return authError(res, 401, 'Token expired');
    }
    // 数据库结构未迁移（例如手动复制旧库跳过迁移）时给出可诊断提示
    if (error.code === 'ER_BAD_FIELD_ERROR' && /token_version/.test(error.sqlMessage || '')) {
        console.error('Database schema not migrated:', error.message);
        return authError(res, 500, 'Database schema not migrated. Run npm run db:migrate.');
    }
    console.error('Authentication error:', error.message);
    return authError(res, 500, 'Authentication error');
}

// ============================================
// VERIFY STAFF TOKEN – 仅员工（audience: hms-staff）
// 兼容旧的 verifyToken 名称，供员工路由使用。
// ============================================
const verifyStaffToken = async (req, res, next) => {
    try {
        const token = extractToken(req);
        if (!token) return authError(res, 401, 'Access denied. No token provided.');

        const decoded = verifyStaffJwt(token);
        const [users] = await pool.execute(
            'SELECT id, name, email, role, is_active, token_version FROM users WHERE id = ? AND is_active = TRUE',
            [decoded.userId]
        );

        if (users.length === 0) {
            return authError(res, 401, 'User not found or inactive');
        }
        // 改密后 token_version 自增，旧令牌立即失效
        if ((decoded.ver || 0) !== (users[0].token_version || 0)) {
            return authError(res, 401, 'Token has been revoked');
        }

        req.user = users[0];
        req.tokenId = decoded.jti;
        return next();
    } catch (error) {
        return handleJwtError(res, error);
    }
};

// ============================================
// VERIFY GUEST TOKEN – 仅访客（audience: hms-guest）
// ============================================
const verifyGuestToken = async (req, res, next) => {
    try {
        const token = extractToken(req);
        if (!token) return authError(res, 401, 'Access denied. No token provided.');

        const decoded = verifyGuestJwt(token);
        const [guests] = await pool.execute(
            'SELECT id, first_name, last_name, email, phone, total_stays, total_spent, token_version FROM guests WHERE id = ?',
            [decoded.guestId]
        );

        if (guests.length === 0) {
            return authError(res, 401, 'Guest not found');
        }
        if ((decoded.ver || 0) !== (guests[0].token_version || 0)) {
            return authError(res, 401, 'Token has been revoked');
        }

        req.user = {
            ...guests[0],
            role: 'guest',
            name: `${guests[0].first_name} ${guests[0].last_name}`
        };
        req.tokenId = decoded.jti;
        return next();
    } catch (error) {
        return handleJwtError(res, error);
    }
};

// 兼容旧名称：verifyToken 现在严格等价于员工令牌校验。
// 访客接口已改用 verifyGuestToken；员工接口继续用 verifyToken 无需改动。
const verifyToken = verifyStaffToken;

// ============================================
// AUTHORIZE – 员工角色白名单（访客令牌无法通过 verifyStaffToken）
// ============================================
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return authError(res, 401, 'Unauthorized');
        }
        if (req.user.role === 'guest') {
            return authError(res, 403, 'Guests are not authorized for this action');
        }
        if (!roles.includes(req.user.role)) {
            return authError(res, 403, 'Insufficient permissions');
        }
        next();
    };
};

// ============================================
// LOG ACTIVITY
// ============================================
const logActivity = async (userId, action, entity, entityId, previousData = null, newData = null, ipAddress = null) => {
    try {
        await pool.execute(
            'INSERT INTO audit_logs (user_id, action, entity, entity_id, previous_data, new_data, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [userId, action, entity, entityId, previousData ? JSON.stringify(previousData) : null, newData ? JSON.stringify(newData) : null, ipAddress]
        );
    } catch (error) {
        console.error('Error logging activity:', error);
    }
};

module.exports = {
    verifyToken,
    verifyStaffToken,
    verifyGuestToken,
    authorize,
    logActivity
};
