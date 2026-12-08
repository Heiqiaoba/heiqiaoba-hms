// JWT 签发/校验统一入口：员工与访客令牌通过 audience 做类型隔离，
// 附带 issuer / jti 便于追踪与（未来）吊销；token 中的 ver 与数据库 token_version 比对，
// 使改密后旧令牌立即失效。
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const ISSUER = 'heiqiaoba-hms';
const AUDIENCE = {
    STAFF: 'hms-staff',
    GUEST: 'hms-guest'
};

function secret() {
    return process.env.JWT_SECRET;
}

function signStaffToken(user) {
    return jwt.sign(
        {
            userId: user.id,
            email: user.email,
            role: user.role,
            ver: user.token_version || 0
        },
        secret(),
        {
            expiresIn: process.env.JWT_EXPIRE || '1d',
            issuer: ISSUER,
            audience: AUDIENCE.STAFF,
            jwtid: crypto.randomUUID()
        }
    );
}

function signGuestToken(guest) {
    return jwt.sign(
        {
            guestId: guest.id,
            email: guest.email,
            ver: guest.token_version || 0
        },
        secret(),
        {
            expiresIn: '7d',
            issuer: ISSUER,
            audience: AUDIENCE.GUEST,
            jwtid: crypto.randomUUID()
        }
    );
}

function verifyStaffToken(token) {
    return jwt.verify(token, secret(), {
        issuer: ISSUER,
        audience: AUDIENCE.STAFF
    });
}

function verifyGuestToken(token) {
    return jwt.verify(token, secret(), {
        issuer: ISSUER,
        audience: AUDIENCE.GUEST
    });
}

module.exports = {
    ISSUER,
    AUDIENCE,
    signStaffToken,
    signGuestToken,
    verifyStaffToken,
    verifyGuestToken
};
