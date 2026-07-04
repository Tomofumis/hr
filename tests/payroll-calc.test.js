/* payroll-calc.js の回帰テスト。実行: node tests/payroll-calc.test.js
   期待値は実装時にブラウザ/node で検証した値（変えるときは意図的な仕様変更のみ）。 */
'use strict';
const assert = require('assert');

global.window = global;
global.localStorage = { getItem: () => null, setItem: () => {} };
require('../hr-data.js');
require('../payroll-calc.js');
const C = window.PayrollCalc;
const HR = window.HRData;

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ok  ' + name); }
  catch (e) { fail++; console.error('  NG  ' + name + ' — ' + e.message); }
}

const SAGAWA = { type: '月給', base: 360000, standardMonthly: 530000, care: true, socialApplicable: true, taxColumn: '甲', dependents: 2, residentTax: 46700, commute: 12000, overtimeMin: 1295 };

console.log('■ 給与計算（佐川 A-001 相当）');
t('社会保険 合計 79,766（健保26,447/介護4,214/子育て610/厚年48,495）', () => {
  const x = C.calc(SAGAWA);
  assert.strictEqual(x.health, 26447);
  assert.strictEqual(x.care, 4214);
  assert.strictEqual(x.childCare, 610);
  assert.strictEqual(x.pension, 48495);
  assert.strictEqual(x.social, 79766);
});
t('残業手当 66,071（月給÷147h×1.25×1295分）', () => assert.strictEqual(C.calc(SAGAWA).overtime, 66071));
t('所得税（甲欄・令和8暫定・扶養2）6,570', () => assert.strictEqual(C.calc(SAGAWA).incomeTax, 6570));
t('差引支給 302,407', () => assert.strictEqual(C.calc(SAGAWA).net, 302407));

console.log('■ 割増率（深夜・法定休日・60h超）');
t('深夜120分＋法定休日60分 → 残業 70,601', () => {
  const x = C.calc({ ...SAGAWA, nightMin: 120, holidayMin: 60, over60Min: 0 });
  assert.strictEqual(x.overtime, 70601);
});

console.log('■ 標準報酬の等級表');
t('報酬 372,000 → 26等級 380,000', () => {
  const g = C.standardMonthly(372000);
  assert.strictEqual(g.healthGrade, 26);
  assert.strictEqual(g.health, 380000);
});
t('報酬 900,000 → 健保41等級 880,000／厚年は650,000にクランプ', () => {
  const g = C.standardMonthly(900000);
  assert.strictEqual(g.healthGrade, 41);
  assert.strictEqual(g.health, 880000);
  assert.strictEqual(g.pension, 650000);
});
t('高額者（標準報酬80万）の厚年 59,475（=650,000×18.3%÷2）', () => {
  const x = C.calc({ type: '月給', base: 800000, standardMonthly: 800000, care: true, socialApplicable: true, taxColumn: '甲', dependents: 0, residentTax: 0, commute: 0, overtimeMin: 0 });
  assert.strictEqual(x.pension, 59475);
  assert.strictEqual(x.health, 39920);
});

console.log('■ 賞与');
t('賞与580,000・前月給与300,000・扶養2 → 社保90,770／税率4.084%／所得税19,980／差引469,250', () => {
  const b = C.calcBonus({ prevPay: 300000, dependents: 2, care: true, socialApplicable: true, taxColumn: '甲' }, 580000);
  assert.strictEqual(b.social, 90770);
  assert.strictEqual(Math.round(b.taxRate * 100000), 4084);
  assert.strictEqual(b.incomeTax, 19980);
  assert.strictEqual(b.net, 469250);
});
t('乙欄の賞与は登録値を使用', () => {
  const b = C.calcBonus({ prevPay: 322000, taxColumn: '乙', bonusTax: 52000, care: true, socialApplicable: true }, 760000);
  assert.strictEqual(b.incomeTax, 52000);
});

console.log('■ 日割り・乙欄低額・通勤非課税');
t('proratePay(240000, 10, 21) = 114,286', () => assert.strictEqual(C.proratePay(240000, 10, 21), 114286));
t('日割り従業員の基本給が按分される', () => {
  const x = C.calc({ type: '月給', base: 240000, standardMonthly: 240000, socialApplicable: true, taxColumn: '甲', dependents: 0, residentTax: 0, commute: 8000, overtimeMin: 0, prorate: { worked: 10, scheduled: 21 } });
  assert.strictEqual(x.base, 114286);
});
t('乙欄・課税対象88,000円未満は3.063%（75,000→2,297）', () => {
  const x = C.calc({ type: '時給', hourly: 1500, workedHours: 50, standardMonthly: 0, socialApplicable: false, taxColumn: '乙', incomeTax: 9999, residentTax: 0, commute: 0, overtimeMin: 0 });
  assert.strictEqual(x.incomeTax, 2297);
});
t('通勤手当は月15万まで非課税（180,000で税が増える）', () => {
  const a = C.calc({ ...SAGAWA, commute: 12000 }).incomeTax;
  const b = C.calc({ ...SAGAWA, commute: 180000 }).incomeTax;
  assert.strictEqual(a, 6570);
  assert.strictEqual(b, 7795);
});

console.log('■ 共通マスタ');
t('従業員マスタは7名・佐川の人事属性あり', () => {
  assert.strictEqual(HR.employees.length, 7);
  const s = HR.employees.find(e => e.code === 'A-001');
  assert.strictEqual(s.name, '佐川 智史');
  assert.strictEqual(s.joined, '2022/05/09');
});
t('勤怠の確定値が残業に反映される（employeeWithAttendance）', () => {
  const store = {};
  global.localStorage = { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } };
  HR.saveAttendance('A-001', { overtimeMin: 480, nightMin: 0, holidayMin: 0 });
  const m = HR.employeeWithAttendance(HR.employees.find(e => e.code === 'A-001'));
  assert.strictEqual(m.overtimeMin, 480);
  assert.strictEqual(C.calc(m).overtime, 24490);
  global.localStorage = { getItem: () => null, setItem: () => {} };
});

console.log('■ 実務強化（6月住民税・会社負担・有給控除）');
t('6月支払は residentTaxJune を使用（佐川 46,900）／7月は通常額（46,700）', () => {
  const sagawa = HR.employees.find(e => e.code === 'A-001');
  HR.period.payMonth = 6;
  assert.strictEqual(C.calc(sagawa).residentTax, 46900);
  HR.period.payMonth = 7;
  assert.strictEqual(C.calc(sagawa).residentTax, 46700);
  HR.period.payMonth = 6;
});
t('会社負担（佐川）86,540・人件費計 524,611', () => {
  const x = C.calc(HR.employees.find(e => e.code === 'A-001'));
  assert.strictEqual(x.employer.total, 86540);
  assert.strictEqual(x.totalCost, 524611);
});
t('有給：付与14・取得1・残13（佐川）／承認済2.0日で残11', () => {
  const sagawa = HR.employees.find(e => e.code === 'A-001');
  assert.deepStrictEqual(HR.leaveOf(sagawa), { granted: 14, used: 1, remain: 13 });
  const store = {};
  global.localStorage = { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } };
  HR.submitRequest({ code: 'A-001', name: '佐川 智史', type: '有給休暇', detail: '2.0日' });
  const id = HR.requests()[0].id;
  HR.setRequestStatus(id, '承認済');
  assert.strictEqual(HR.leaveOf(sagawa).remain, 11);
  global.localStorage = { getItem: () => null, setItem: () => {} };
});

console.log('');
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
