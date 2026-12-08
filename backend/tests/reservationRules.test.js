const test = require('node:test');
const assert = require('node:assert/strict');
const {
    nightsBetween,
    isValidDateString,
    validateReservationInput,
    validateSearchDates,
    computeFinancials,
    MAX_NIGHTS
} = require('../src/utils/reservationRules');

// 固定"今天"，让测试不依赖运行时日期
const TODAY = '2026-01-10';

const valid = () => ({
    guest_id: 1,
    room_id: 2,
    check_in_date: '2026-01-20',
    check_out_date: '2026-01-22',
    adults: 2,
    total_amount: '300.00',
    deposit_paid: '100.00',
    source: 'direct'
});

test('日期校验与晚数计算', () => {
    assert.equal(isValidDateString('2026-01-20'), true);
    assert.equal(isValidDateString('2026-13-01'), false);
    assert.equal(isValidDateString('not-a-date'), false);
    assert.equal(nightsBetween('2026-01-20', '2026-01-22'), 2);
});

test('合法预订输入无错误', () => {
    assert.deepEqual(validateReservationInput(valid(), { today: TODAY }), []);
});

test('退房必须晚于入住', () => {
    const errors = validateReservationInput(
        { ...valid(), check_out_date: '2026-01-20' },
        { today: TODAY }
    );
    assert.ok(errors.some((e) => e.includes('after check-in')));
});

test('入住日期不能早于今天（新建时）', () => {
    const errors = validateReservationInput(
        { ...valid(), check_in_date: '2026-01-01', check_out_date: '2026-01-03' },
        { today: TODAY }
    );
    assert.ok(errors.some((e) => e.includes('past')));
});

test('超长住宿被拒绝', () => {
    const errors = validateReservationInput(
        { ...valid(), check_out_date: '2027-02-01' },
        { today: TODAY }
    );
    assert.ok(errors.some((e) => e.includes(String(MAX_NIGHTS))));
});

test('定金不能超过总额', () => {
    const errors = validateReservationInput(
        { ...valid(), deposit_paid: '400.00' },
        { today: TODAY }
    );
    assert.ok(errors.some((e) => e.includes('Deposit cannot be more')));
});

test('编辑时未改入住日期，不因过去日期报错', () => {
    const existing = { ...valid(), check_in_date: '2026-01-01', check_out_date: '2026-01-03' };
    const errors = validateReservationInput(
        { adults: 3 }, // 只改人数，不带日期
        { existing, today: TODAY }
    );
    assert.deepEqual(errors, []);
});

test('搜索日期校验', () => {
    assert.deepEqual(validateSearchDates('2026-01-20', '2026-01-22'), []);
    assert.ok(validateSearchDates('2026-01-22', '2026-01-20').length > 0);
});

test('财务计算：余额与支付状态', () => {
    assert.deepEqual(computeFinancials({ total_amount: 300, deposit_paid: 100 }), {
        balance: 200,
        payment_status: 'partial'
    });
    assert.deepEqual(computeFinancials({ total_amount: 300, deposit_paid: 300 }), {
        balance: 0,
        payment_status: 'paid'
    });
    assert.deepEqual(computeFinancials({ total_amount: 300, deposit_paid: 0 }), {
        balance: 300,
        payment_status: 'pending'
    });
});
