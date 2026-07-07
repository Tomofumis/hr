/* 給与デスク — 共通マスタ（単一の真実）
   事業所設定・料率・所定労働をここに集約。payroll-calc.js と各画面はこれを参照する。
   ※将来は localStorage 連携で「設定画面の変更→全画面に反映」も可能。 */
(function (global) {
  global.HRData = {
    office: {
      name: '吉田国際特許事務所',
      rep: '吉田 雅比呂',
      corpNumber: '1234567890123',
      addr: '東京都千代田区九段北4-1-5市ヶ谷法曹ビル308',
      tel: '03-6277-7466',
      // 所定労働：09:00-17:00（7時間）・休憩60分。月147時間（7h×21日）。
      schedStart: '09:00', schedEnd: '17:00', schedHours: 7, breakMin: 60, workHoursMonth: 147,
    },
    // 控除料率（payroll-calc.js が参照。設定画面の表示もこれに揃える）
    rates: {
      health: 0.0998,      // 健康保険料率（労使合計）
      care: 0.0159,        // 介護保険料率（労使合計・40〜64歳）
      childCare: 0.00115,  // 子ども・子育て支援金（本人負担・対標準報酬）
      pension: 0.183,      // 厚生年金保険料率（労使合計）
      employment: 0.006,   // 雇用保険料率（本人負担分）※年度で変動（令和6年度0.6%）。要・年度確認
      taxYear: 'R8',       // 所得税の適用年度（payroll-calc の TAX_TABLES のキー）
      // 割増率（労働基準法）
      overtimeMult: 1.25,  // 時間外（法定外）の割増
      nightAdd: 0.25,      // 深夜（22:00-翌5:00）の加算
      holidayMult: 1.35,   // 法定休日労働の割増
      over60Mult: 1.50,    // 月60時間超の時間外の割増
    },
    // サイドバーの共通ナビ（単一の真実）。各ページは HRData.NAV を参照し、
    // active はページ自身のファイル名との一致で判定する。
    NAV: [
      ['ダッシュボード', 'layout-dashboard', '給与ダッシュボード.dc.html'],
      ['従業員', 'users', '従業員.dc.html'],
      ['勤怠', 'clock', '勤怠.dc.html'],
      ['休暇・有給', 'palmtree', '休暇・有給.dc.html'],
      ['給与計算', 'calculator', '給与計算.dc.html'],
      ['明細チェック', 'clipboard-check', '明細チェック.dc.html'],
      ['賞与', 'gift', '賞与.dc.html'],
      ['年末調整', 'file-text', '年末調整.dc.html'],
      ['書類・手続き', 'folder', '書類.dc.html'],
      ['設定', 'settings', '設定.dc.html'],
    ],
    // 通知設定（勤怠異常のリマインド先。設定画面で変更可）
    notify: { email: 'mirumiru.ip@gmail.com', slackWebhook: '', discordWebhook: '' },
    // 支払期間（住民税の6月特殊月判定などに使用）。選択月は localStorage で全画面共有。
    period: { year: 2026, payMonth: 6 },
    // 従業員マスタ（単一の真実）。各画面はこれを参照する。
    // 明細チェック用：base/hourly/workedHours/standardMonthly/care/socialApplicable/taxColumn/
    //   dependents/residentTax/prevResidentTax/commute/overtimeMin/incomeTax(乙)/actualDelta
    // 賞与用：prevPay(前月社保後給与)/grade/bonus
    employees: [
      { code: 'A-001', name: '佐川 智史', type: '月給', base: 360000, standardMonthly: 530000, care: true, socialApplicable: true, taxColumn: '甲', dependents: 2, residentTax: 46700, prevResidentTax: 46700, commute: 12000, overtimeMin: 1295, prevPay: 332000, grade: 'A', bonus: 580000, dept: '管理部', joined: '2022/05/09', kubun: '正社員', status: '在籍', residentTaxJune: 46900, usedLeave: 1 },
      { code: 'A-002', name: '瀬川', type: '月給', base: 255000, standardMonthly: 380000, care: true, socialApplicable: true, taxColumn: '甲', dependents: 0, residentTax: 20000, prevResidentTax: 20000, commute: 9800, overtimeMin: 2870, prevPay: 237000, grade: 'B', bonus: 420000, dept: '特許部', joined: '2019/07/16', kubun: '正社員', status: '在籍', residentTaxJune: 20300, usedLeave: 12 },
      { code: 'A-003', name: '中原', type: '月給', base: 250000, standardMonthly: 360000, care: true, socialApplicable: true, taxColumn: '甲', dependents: 0, residentTax: 0, prevResidentTax: 0, commute: 14000, overtimeMin: 920, prevPay: 228000, grade: 'B', bonus: 400000, actualDelta: { '社保': 2400 }, usedLeave: 6, dept: '特許部', joined: '2019/04/01', kubun: '正社員', status: '在籍' },
      { code: 'A-004', name: '鷲尾', type: '月給', base: 230000, standardMonthly: 340000, care: false, socialApplicable: true, taxColumn: '乙', dependents: 0, residentTax: 15400, prevResidentTax: 0, commute: 8400, overtimeMin: 640, incomeTax: 11800, prevPay: 203000, grade: 'B', bonus: 360000, dept: '特許部', joined: '2023/04/01', kubun: '正社員', status: '在籍', residentTaxJune: 15400, usedLeave: 3 },
      { code: 'A-005', name: '張', type: '月給', base: 240000, standardMonthly: 340000, care: false, socialApplicable: true, taxColumn: '乙', dependents: 0, residentTax: 13200, prevResidentTax: 13200, commute: 12000, overtimeMin: 645, incomeTax: 12500, prevPay: 210000, grade: 'B', bonus: 380000, actualDelta: { '通勤': 3000 }, residentTaxJune: 13400, usedLeave: 9.5, dept: '特許部', joined: '2021/10/01', kubun: '正社員', status: '在籍' },
      { code: 'A-006', name: '栂', type: '時給', hourly: 2000, workedHours: 82.45, standardMonthly: 0, care: false, socialApplicable: false, taxColumn: '甲', dependents: 0, residentTax: 0, prevResidentTax: 0, commute: 6200, overtimeMin: 0, prevPay: 164900, grade: 'C', bonus: 250000, dept: '事務', joined: '2024/06/01', kubun: 'パート', status: '在籍', usedLeave: 2 },
      // 入社途中（2026/6/16入社）。当月は日割り（出勤10日／所定21日）。
      { code: 'A-007', name: '新村', type: '月給', base: 240000, standardMonthly: 240000, care: false, socialApplicable: true, taxColumn: '甲', dependents: 0, residentTax: 0, prevResidentTax: 0, commute: 8000, overtimeMin: 0, prorate: { worked: 10, scheduled: 21 }, dept: '事務', joined: '2026/06/16', kubun: '正社員', status: '在籍', usedLeave: 0, prevPay: 0, grade: 'B', bonus: 0 },
    ],
  };

  // デモモード：明細チェックの検証用のズレ（actualDelta）を有効にするか。
  // 実運用では OFF にして「計算＝実績」の状態から使い始める。
  global.HRData.demoMode = function () {
    try { return (global.localStorage && global.localStorage.getItem('hr_demo')) !== 'off'; } catch (e) { return true; }
  };
  global.HRData.setDemoMode = function (on) {
    try { if (global.localStorage) global.localStorage.setItem('hr_demo', on ? 'on' : 'off'); } catch (e) {}
  };

  // 選択中の支払月（ヘッダーの月セレクタ）。全画面で共有し、計算（住民税の
  // 6月特殊月など）とスナップショット参照に反映する。
  global.HRData.setPayMonth = function (m) {
    try {
      global.HRData.period.payMonth = m;
      if (global.localStorage) global.localStorage.setItem('hr_paymonth', String(m));
    } catch (e) {}
  };
  try {
    if (global.localStorage) {
      var pm = parseInt(global.localStorage.getItem('hr_paymonth') || '', 10);
      if (pm >= 1 && pm <= 12) global.HRData.period.payMonth = pm;
    }
  } catch (e) {}

  // 勤怠の確定値ストア（localStorage）。勤怠編集が締め申請時に保存し、給与計算・
  // 明細チェックが従業員コードで参照して残業手当の計算に反映する（勤怠→給与の連携）。
  global.HRData.saveAttendance = function (code, data) {
    try {
      if (!global.localStorage) return;
      var all = JSON.parse(global.localStorage.getItem('hr_attendance') || '{}');
      all[code] = data;
      global.localStorage.setItem('hr_attendance', JSON.stringify(all));
      global.HRData.audit('勤怠の締め確定', code + '：時間外 ' + Math.floor((data.overtimeMin || 0) / 60) + '時間');
    } catch (e) {}
  };
  global.HRData.attendanceOf = function (code) {
    try {
      if (!global.localStorage) return null;
      var all = JSON.parse(global.localStorage.getItem('hr_attendance') || '{}');
      return all[code] || null;
    } catch (e) { return null; }
  };
  // マスタに勤怠の確定値（残業・深夜・法定休日）を上書きした従業員オブジェクトを返す
  global.HRData.employeeWithAttendance = function (emp) {
    var a = global.HRData.attendanceOf(emp.code);
    if (!a) return emp;
    var m = {}; for (var k in emp) m[k] = emp[k];
    if (a.overtimeMin != null) m.overtimeMin = a.overtimeMin;
    if (a.nightMin != null) m.nightMin = a.nightMin;
    if (a.holidayMin != null) m.holidayMin = a.holidayMin;
    // 時給者は確定した総労働時間を基本給の計算（時給×時間）に反映
    if (m.type === '時給' && a.workedHours != null) m.workedHours = a.workedHours;
    return m;
  };

  // 入社（従業員の追加）。hr_added_emps に永続化し、起動時にマスタへマージする。
  global.HRData.addEmployee = function (emp) {
    try {
      var codes = global.HRData.employees.map(function (e) { return +String(e.code).replace(/\D/g, ''); });
      emp.code = 'A-' + ('00' + (Math.max.apply(null, codes) + 1)).slice(-3);
      global.HRData.employees.push(emp);
      if (global.localStorage) {
        var added = JSON.parse(global.localStorage.getItem('hr_added_emps') || '[]');
        added.push(emp);
        global.localStorage.setItem('hr_added_emps', JSON.stringify(added));
      }
      global.HRData.audit('従業員の追加（入社）', emp.code + '：' + emp.name + '（' + (emp.joined || '') + ' 入社）');
      return emp.code;
    } catch (e) { return null; }
  };

  // 賞与の確定。支給日つきで全員分の賞与計算を保存し、賞与支払届・仕訳の元データにする。
  global.HRData.finalizeBonus = function (payDate) {
    try {
      var C = global.PayrollCalc;
      if (!C) return null;
      var rows = global.HRData.employees.filter(function (e) { return (e.bonus || 0) > 0; }).map(function (e) {
        var b = C.calcBonus({ prevPay: e.prevPay, dependents: e.dependents, care: e.care, socialApplicable: e.socialApplicable, taxColumn: e.taxColumn, bonusTax: e.bonusTaxOtsu || 0 }, e.bonus);
        return { code: e.code, name: e.name, gross: e.bonus, standardBonus: b.standardBonus, social: b.social, incomeTax: b.incomeTax, net: b.net };
      });
      var totals = rows.reduce(function (a, r) { a.gross += r.gross; a.social += r.social; a.incomeTax += r.incomeTax; a.net += r.net; return a; }, { gross: 0, social: 0, incomeTax: 0, net: 0 });
      var snap = { finalizedAt: new Date().toISOString(), payDate: payDate, rows: rows, totals: totals };
      global.localStorage.setItem('hr_bonus', JSON.stringify(snap));
      global.HRData.audit('賞与の確定', payDate + ' 支給（' + rows.length + '名・総額 ' + totals.gross.toLocaleString('ja-JP') + '）');
      return snap;
    } catch (e) { return null; }
  };
  global.HRData.bonusSnapshot = function () {
    try { return JSON.parse(global.localStorage.getItem('hr_bonus') || 'null'); } catch (e) { return null; }
  };
  global.HRData.unfinalizeBonus = function () { try { global.localStorage.removeItem('hr_bonus'); global.HRData.audit('賞与確定の解除', ''); } catch (e) {} };

  // 月次スナップショット（給与の確定）。給与計算の「確定」で当月の全員分計算結果を
  // 保存し、賃金台帳・源泉徴収簿・ポータルの過去明細が実履歴を参照できるようにする。
  global.HRData.snapshots = function () {
    try { return JSON.parse(global.localStorage.getItem('hr_snapshots') || '{}'); } catch (e) { return {}; }
  };
  global.HRData.snapshotOf = function (ym) { return global.HRData.snapshots()[ym] || null; };
  global.HRData.finalizeMonth = function (ym, payMonth) {
    try {
      var C = global.PayrollCalc;
      if (!C) return null;
      var prev = global.HRData.period.payMonth;
      if (payMonth) global.HRData.period.payMonth = payMonth;
      var rows = global.HRData.employees.map(function (e) {
        var m = global.HRData.employeeWithAttendance(e);
        var x = C.calc(m);
        return { code: e.code, name: e.name, base: x.base, overtime: x.overtime, commute: x.commute,
          gross: x.gross, health: x.health, care: x.care, childCare: x.childCare, pension: x.pension,
          social: x.social, employment: x.employment, incomeTax: x.incomeTax, residentTax: x.residentTax,
          deduction: x.deduction, net: x.net, employerTotal: x.employer ? x.employer.total : 0, totalCost: x.totalCost || x.gross };
      });
      global.HRData.period.payMonth = prev;
      var totals = rows.reduce(function (a, r) {
        a.gross += r.gross; a.net += r.net; a.deduction += r.deduction; a.totalCost += r.totalCost; return a;
      }, { gross: 0, net: 0, deduction: 0, totalCost: 0 });
      var all = global.HRData.snapshots();
      all[ym] = { finalizedAt: new Date().toISOString(), rows: rows, totals: totals };
      global.localStorage.setItem('hr_snapshots', JSON.stringify(all));
      global.HRData.audit('給与の確定', ym + '（' + rows.length + '名・総支給 ' + totals.gross.toLocaleString('ja-JP') + '）');
      return all[ym];
    } catch (e) { return null; }
  };
  global.HRData.unfinalizeMonth = function (ym) {
    try {
      var all = global.HRData.snapshots();
      if (all[ym]) { delete all[ym]; global.localStorage.setItem('hr_snapshots', JSON.stringify(all)); global.HRData.audit('給与確定の解除', ym); }
    } catch (e) {}
  };

  // 変更履歴（監査ログ）。主要な保存操作を localStorage（hr_audit・最大200件）に記録する。
  global.HRData.audit = function (action, detail) {
    try {
      if (!global.localStorage) return;
      var log = JSON.parse(global.localStorage.getItem('hr_audit') || '[]');
      log.unshift({ t: new Date().toISOString(), action: action, detail: detail || '' });
      if (log.length > 200) log.length = 200;
      global.localStorage.setItem('hr_audit', JSON.stringify(log));
    } catch (e) {}
  };
  global.HRData.auditLog = function () {
    try { return JSON.parse(global.localStorage.getItem('hr_audit') || '[]'); } catch (e) { return []; }
  };
  global.HRData.clearAudit = function () { try { global.localStorage.removeItem('hr_audit'); } catch (e) {} };

  // 休暇・残業申請ストア（localStorage）。ポータルが申請し、管理（休暇・有給）が承認/却下する。
  global.HRData.requests = function () {
    try { return JSON.parse(global.localStorage.getItem('hr_requests') || '[]'); } catch (e) { return []; }
  };
  global.HRData.submitRequest = function (req) {
    try {
      var all = global.HRData.requests();
      req.id = 'q' + Date.now() + Math.floor(Math.random() * 1000);
      req.status = req.status || '承認待ち';
      all.unshift(req);
      global.localStorage.setItem('hr_requests', JSON.stringify(all));
      global.HRData.audit('申請の提出', (req.name || req.code) + '：' + req.type + '（' + req.detail + '）');
      return req.id;
    } catch (e) { return null; }
  };
  global.HRData.setRequestStatus = function (id, status) {
    try {
      var all = global.HRData.requests();
      var r = all.find(function (x) { return x.id === id; });
      if (r) { r.status = status; global.localStorage.setItem('hr_requests', JSON.stringify(all)); global.HRData.audit('申請の' + status, (r.name || r.code) + '：' + r.type); }
    } catch (e) {}
  };

  // 承認済の有給申請（共有ストア）から取得日数を集計（有給=記載の日数、半休=0.5既定）
  global.HRData.approvedLeaveDays = function (code) {
    try {
      var all = global.HRData.requests();
      return all.filter(function (r) { return r.code === code && r.status === '承認済' && (r.type.indexOf('有給') >= 0 || r.type.indexOf('半休') >= 0); })
        .reduce(function (a, r) {
          var m = String(r.detail || '').match(/([0-9.]+)\s*日/);
          var d = m ? parseFloat(m[1]) : (r.type.indexOf('半休') >= 0 ? 0.5 : 1);
          return a + (isNaN(d) ? 0 : d);
        }, 0);
    } catch (e) { return 0; }
  };
  // 有給の法定付与日数（勤続年数・通常の労働者）と残日数
  global.HRData.leaveOf = function (emp) {
    var y = 0;
    try {
      var m = String(emp.joined || '').match(/(\d+)\/(\d+)\/(\d+)/);
      if (m) y = (new Date(2026, 5, 1) - new Date(+m[1], +m[2] - 1, +m[3])) / (365.25 * 864e5);
    } catch (e) {}
    var g = y >= 6.5 ? 20 : y >= 5.5 ? 18 : y >= 4.5 ? 16 : y >= 3.5 ? 14 : y >= 2.5 ? 12 : y >= 1.5 ? 11 : y >= 0.5 ? 10 : 0;
    var used = (emp.usedLeave || 0) + global.HRData.approvedLeaveDays(emp.code);
    return { granted: g, used: used, remain: Math.max(0, g - used) };
  };

  // 従業員マスタの編集値ストア（localStorage）。従業員詳細の編集を全画面に反映する。
  global.HRData.saveEmployeeOverride = function (code, patch) {
    try {
      if (!global.localStorage) return;
      var all = JSON.parse(global.localStorage.getItem('hr_emp_overrides') || '{}');
      all[code] = Object.assign(all[code] || {}, patch);
      global.localStorage.setItem('hr_emp_overrides', JSON.stringify(all));
      // 実行中の HRData にも即時反映
      var e = global.HRData.employees.find(function (x) { return x.code === code; });
      if (e) Object.assign(e, patch);
      global.HRData.audit('従業員マスタの編集', code + '：' + Object.keys(patch).join('・'));
    } catch (e2) {}
  };
  try {
    if (global.localStorage) {
      var added = JSON.parse(global.localStorage.getItem('hr_added_emps') || '[]');
      added.forEach(function (e) { if (!global.HRData.employees.some(function (x) { return x.code === e.code; })) global.HRData.employees.push(e); });
      var ov = JSON.parse(global.localStorage.getItem('hr_emp_overrides') || 'null');
      if (ov) global.HRData.employees.forEach(function (e) { if (ov[e.code]) Object.assign(e, ov[e.code]); });
    }
  } catch (e3) {}

  // 設定画面の保存値（localStorage）があれば上書き → 全画面の計算に反映
  try {
    if (global.localStorage) {
      var saved = JSON.parse(global.localStorage.getItem('hr_settings') || 'null');
      if (saved) {
        if (saved.rates) for (var k in saved.rates) { if (saved.rates[k] != null) global.HRData.rates[k] = saved.rates[k]; }
        if (saved.office) for (var k2 in saved.office) { if (saved.office[k2] != null) global.HRData.office[k2] = saved.office[k2]; }
        if (saved.notify) global.HRData.notify = Object.assign(global.HRData.notify || {}, saved.notify);
      }
    }
  } catch (e) {}
})(typeof window !== 'undefined' ? window : this);
