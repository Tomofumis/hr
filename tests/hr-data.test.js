/* hr-data.js のストア層（localStorage）の回帰テスト。実行: node tests/hr-data.test.js
   モックの localStorage で保存・復元・マージ・採番・確定を検証する。 */
'use strict';
const assert = require('assert');

// モック localStorage（テスト内で中身を検査できる）
const store = {};
global.window = global;
global.localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; },
};

require('../hr-data.js');
require('../payroll-calc.js');
const HR = window.HRData;

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ok  ' + name); }
  catch (e) { fail++; console.error('  NG  ' + name + ' — ' + e.message); }
}

console.log('■ 共通ナビ・マスタの基本形');
t('NAV は10項目・全て [label, icon, href]', () => {
  assert.strictEqual(HR.NAV.length, 10);
  HR.NAV.forEach(n => assert.strictEqual(n.length, 3));
});
t('従業員マスタ7名・コードは A-0XX 形式', () => {
  assert.strictEqual(HR.employees.length, 7);
  HR.employees.forEach(e => assert.match(e.code, /^A-\d{3}$/));
});

console.log('■ 従業員マスタの編集（overrides）');
t('saveEmployeeOverride：即時反映＋localStorageに永続', () => {
  HR.saveEmployeeOverride('A-001', { base: 370000 });
  assert.strictEqual(HR.employees.find(e => e.code === 'A-001').base, 370000);
  assert.strictEqual(JSON.parse(store.hr_emp_overrides)['A-001'].base, 370000);
  HR.saveEmployeeOverride('A-001', { base: 360000 });   // 復元
});
t('override は既存キーへマージ（上書きでなく統合）', () => {
  HR.saveEmployeeOverride('A-002', { commute: 10000 });
  HR.saveEmployeeOverride('A-002', { dependents: 1 });
  const ov = JSON.parse(store.hr_emp_overrides)['A-002'];
  assert.strictEqual(ov.commute, 10000);
  assert.strictEqual(ov.dependents, 1);
  delete store.hr_emp_overrides;
});

console.log('■ 従業員の追加（入社）');
t('addEmployee：最大コード+1 で採番し hr_added_emps に永続', () => {
  const code = HR.addEmployee({ name: 'テスト太郎', type: '月給', base: 200000, standardMonthly: 200000, joined: '2026/09/01' });
  assert.strictEqual(code, 'A-008');
  assert.strictEqual(HR.employees.length, 8);
  assert.strictEqual(JSON.parse(store.hr_added_emps).length, 1);
  HR.employees.pop(); delete store.hr_added_emps;   // 後片付け
});

console.log('■ 勤怠の確定値ストア');
t('saveAttendance → attendanceOf → employeeWithAttendance で残業が上書きされる', () => {
  HR.saveAttendance('A-001', { overtimeMin: 480, nightMin: 30, holidayMin: 0 });
  assert.strictEqual(HR.attendanceOf('A-001').overtimeMin, 480);
  const m = HR.employeeWithAttendance(HR.employees.find(e => e.code === 'A-001'));
  assert.strictEqual(m.overtimeMin, 480);
  assert.strictEqual(m.nightMin, 30);
  delete store.hr_attendance;
});
t('確定値がない従業員はマスタの値のまま', () => {
  const m = HR.employeeWithAttendance(HR.employees.find(e => e.code === 'A-002'));
  assert.strictEqual(m.overtimeMin, 2870);
});

console.log('■ 申請ワークフロー・有給');
t('submitRequest → setRequestStatus のステータス往復', () => {
  const id = HR.submitRequest({ code: 'A-001', name: '佐川', type: '有給休暇', detail: '1.0日' });
  assert.strictEqual(HR.requests()[0].status, '承認待ち');
  HR.setRequestStatus(id, '承認済');
  assert.strictEqual(HR.requests()[0].status, '承認済');
});
t('approvedLeaveDays：承認済の日数のみ集計（詳細から日数をパース）', () => {
  HR.submitRequest({ code: 'A-001', name: '佐川', type: '有給休暇', detail: '2.0日' });   // 承認待ち→数えない
  assert.strictEqual(HR.approvedLeaveDays('A-001'), 1);
  delete store.hr_requests;
});
t('leaveOf：入社日→法定付与、承認済を自動控除', () => {
  const sagawa = HR.employees.find(e => e.code === 'A-001');
  assert.deepStrictEqual(HR.leaveOf(sagawa), { granted: 14, used: 1, remain: 13 });
});

console.log('■ 月次スナップショット（給与の確定）');
t('finalizeMonth：7名分保存・totals が行合計と一致', () => {
  const snap = HR.finalizeMonth('2026-06', 6);
  assert.strictEqual(snap.rows.length, 7);
  const g = snap.rows.reduce((a, r) => a + r.gross, 0);
  assert.strictEqual(snap.totals.gross, g);
  assert.ok(HR.snapshotOf('2026-06'));
});
t('payMonth 指定で6月の住民税特殊月が反映される（5月確定と別額）', () => {
  const may = HR.finalizeMonth('2026-05', 5);
  const jun = HR.snapshotOf('2026-06');
  const rMay = may.rows.find(r => r.code === 'A-001');
  const rJun = jun.rows.find(r => r.code === 'A-001');
  assert.strictEqual(rMay.residentTax, 46700);
  assert.strictEqual(rJun.residentTax, 46900);
});
t('unfinalizeMonth：該当月のみ削除', () => {
  HR.unfinalizeMonth('2026-05');
  assert.strictEqual(HR.snapshotOf('2026-05'), null);
  assert.ok(HR.snapshotOf('2026-06'));
  delete store.hr_snapshots;
});

console.log('■ 賞与の確定');
t('finalizeBonus：支給日つきで保存・貸借の元データ（totals）が行合計と一致', () => {
  const snap = HR.finalizeBonus('2026/07/10');
  assert.strictEqual(snap.payDate, '2026/07/10');
  const net = snap.rows.reduce((a, r) => a + r.net, 0);
  assert.strictEqual(snap.totals.net, net);
  assert.strictEqual(snap.totals.gross - snap.totals.social - snap.totals.incomeTax, snap.totals.net);
  HR.unfinalizeBonus();
  assert.strictEqual(HR.bonusSnapshot(), null);
});

console.log('■ 監査ログ・設定の復元');
t('audit：主要操作が記録され、上限200件で切り詰め', () => {
  delete store.hr_audit;
  for (let i = 0; i < 205; i++) HR.audit('テスト', String(i));
  assert.strictEqual(HR.auditLog().length, 200);
  assert.strictEqual(HR.auditLog()[0].detail, '204');   // 新しい順
  HR.clearAudit();
  assert.strictEqual(HR.auditLog().length, 0);
});
t('hr_settings の notify/rates が起動時にマージされる（再require）', () => {
  store.hr_settings = JSON.stringify({ rates: { health: 0.11 }, notify: { email: 'test@example.com' } });
  delete require.cache[require.resolve('../hr-data.js')];
  require('../hr-data.js');
  assert.strictEqual(window.HRData.rates.health, 0.11);
  assert.strictEqual(window.HRData.notify.email, 'test@example.com');
  delete store.hr_settings;
});

console.log('');
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
