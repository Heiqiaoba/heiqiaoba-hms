// JWT 类型隔离测试：员工令牌与访客令牌不能互相冒充
process.env.JWT_SECRET = 'test-secret-for-unit-tests';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
    signStaffToken,
    signGuestToken,
    verifyStaffToken,
    verifyGuestToken,
    ISSUER,
    AUDIENCE
} = require('../src/utils/token');

const staff = { id: 1, email: 'admin@example.com', role: 'admin', token_version: 0 };
const guest = { id: 1, email: 'guest@example.com', token_version: 0 };

test('员工令牌可被员工校验器验证，含 iss/aud/jti/ver', () => {
    const token = signStaffToken(staff);
    const decoded = verifyStaffToken(token);
    assert.equal(decoded.userId, 1);
    assert.equal(decoded.role, 'admin');
    assert.equal(decoded.ver, 0);
    assert.equal(decoded.iss, ISSUER);
    assert.equal(decoded.aud, AUDIENCE.STAFF);
    assert.ok(decoded.jti);
});

test('访客令牌可被访客校验器验证', () => {
    const token = signGuestToken(guest);
    const decoded = verifyGuestToken(token);
    assert.equal(decoded.guestId, 1);
    assert.equal(decoded.aud, AUDIENCE.GUEST);
});

test('员工令牌不能当作访客令牌使用', () => {
    assert.throws(() => verifyGuestToken(signStaffToken(staff)));
});

test('访客令牌不能当作员工令牌使用', () => {
    assert.throws(() => verifyStaffToken(signGuestToken(guest)));
});

test('token_version 进入令牌，便于改密后吊销比对', () => {
    const decoded = verifyStaffToken(signStaffToken({ ...staff, token_version: 7 }));
    assert.equal(decoded.ver, 7);
});
