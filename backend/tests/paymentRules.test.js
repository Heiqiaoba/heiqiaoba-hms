const test = require('node:test');
const assert = require('node:assert/strict');
const {
    parseAmountToCents,
    moneyToCents,
    centsToMoney,
    formatMoney,
    getBalanceCents,
    validatePaymentInput,
    MAX_AMOUNT_CENTS
} = require('../src/utils/paymentRules');

const valid = () => ({
    reservation_id: 1,
    guest_id: 2,
    amount: '100.50',
    payment_method: 'cash'
});

test('金额换算：字符串/数字均按分处理，保留两位小数', () => {
    assert.equal(moneyToCents('100.50'), 10050);
    assert.equal(moneyToCents(0.1 + 0.2), 30); // Math.round 消除浮点误差
    assert.equal(centsToMoney(10050), 100.5);
    assert.equal(formatMoney(10050), '100.50');
});

test('parseAmountToCents 拒绝 0、负数与超过两位小数', () => {
    assert.equal(parseAmountToCents('100.50'), 10050);
    assert.equal(parseAmountToCents('0'), null);
    assert.equal(parseAmountToCents('-5'), null);
    assert.equal(parseAmountToCents('1.234'), null);
    assert.equal(parseAmountToCents('abc'), null);
    assert.equal(parseAmountToCents(MAX_AMOUNT_CENTS / 100 + 1), null);
});

test('余额 = 总额 - 已付（按分精确计算）', () => {
    assert.equal(getBalanceCents({ total_amount: '200.00', deposit_paid: '50.50' }), 14950);
    assert.equal(getBalanceCents({ total_amount: 100, deposit_paid: 100 }), 0);
});

test('合法付款输入无错误', () => {
    assert.deepEqual(validatePaymentInput(valid()), []);
});

test('付款校验：必填项缺失', () => {
    const errors = validatePaymentInput({});
    assert.ok(errors.includes('Reservation ID is required'));
    assert.ok(errors.includes('Guest ID is required'));
    assert.ok(errors.includes('Valid amount is required'));
    assert.ok(errors.includes('Payment method is required'));
});

test('付款校验：非法支付方式与超额 deposited 状态', () => {
    const errors = validatePaymentInput({ ...valid(), payment_method: 'bitcoin' });
    assert.ok(errors.includes('Invalid payment method'));
    const statusErrors = validatePaymentInput({ ...valid(), status: 'refunded' });
    assert.ok(statusErrors.some((e) => e.includes('refund action')));
});

test('付款校验：币种三位字母、备注长度上限', () => {
    assert.ok(validatePaymentInput({ ...valid(), currency: 'US' }).length > 0);
    assert.equal(validatePaymentInput({ ...valid(), currency: 'USD' }).length, 0);
    assert.ok(validatePaymentInput({ ...valid(), notes: 'x'.repeat(1001) }).length > 0);
});
