// ===============================
// Notebook Planner JS (Final Fixed Version)
// ===============================

const txnForm = document.getElementById('txnForm');
const txnsList = document.getElementById('txnsList');
const totalIncomeEl = document.getElementById('totalIncome');
const totalSpentEl = document.getElementById('totalSpent');
const totalSavedEl = document.getElementById('totalSaved');
const totalInvestedEl = document.getElementById('totalInvested');
const remainingBalanceEl = document.getElementById('remainingBalance');
const savingsGoalInput = document.getElementById('savingsGoal');
const investmentsInput = document.getElementById('investments');
const savingsProgressBar = document.getElementById('savingsProgressBar');
const savingsProgressText = document.getElementById('savingsProgressText');
const monthLabel = document.getElementById('monthLabel');
const goalsList = document.getElementById('goalsList');
const newGoalInput = document.getElementById('newGoal');
const addGoalBtn = document.getElementById('addGoalBtn');
const affirmationEl = document.getElementById('affirmation');
const clearAllBtn = document.getElementById('clearAllBtn');
const resetMonthBtn = document.getElementById('resetMonthBtn');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const exportBtn = document.getElementById('exportBtn');
const importFile = document.getElementById('importFile');
const accentColor = document.getElementById('accentColor');
const applyThemeBtn = document.getElementById('applyTheme');
const resetThemeBtn = document.getElementById('resetTheme');
const cardColor = document.getElementById('cardColor');

let currentDate = new Date();
let pieChart, barChart;

const PRESET_BACKGROUNDS = {
  default: 'linear-gradient(180deg,#f2e9df 0%, #efe6db 100%)',
  '#f7f0e6': '#f7f0e6',
  '#eef6f2': '#eef6f2',
  '#f0f7ff': '#f0f7ff',
  '#fffaf0': '#fffaf0',
  '#fff0f5': '#fff0f5',
  '#222222': '#222222'
};

const themeKey = 'plannerTheme';

// =============== Utility ===================
function getMonthKey() {
  return currentDate.getFullYear() + '-' + (currentDate.getMonth() + 1);
}

function loadData() {
  return JSON.parse(localStorage.getItem(getMonthKey())) || {
    txns: [],
    goals: [],
    affirmation: '',
    savingsGoal: 0,
    investments: 0
  };
}

function saveData(data) {
  localStorage.setItem(getMonthKey(), JSON.stringify(data));
}

function formatCurrency(num) {
  return '₹' + num.toFixed(2);
}

function setTodayDate() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('txnDate').value = today;
}

// =============== Month ===================
function updateMonthLabel() {
  monthLabel.textContent = currentDate.toLocaleString('default', {
    month: 'long',
    year: 'numeric'
  });
  render();
}

prevMonthBtn.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  updateMonthLabel();
});

nextMonthBtn.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  updateMonthLabel();
});

// =============== Transactions ===================
txnForm.addEventListener('submit', e => {
  e.preventDefault();
  const data = loadData();

  const txn = {
    date: txnForm.txnDate.value,
    desc: txnForm.txnDesc.value,
    amount: parseFloat(txnForm.txnAmount.value),
    type: txnForm.txnType.value
  };

  data.txns.push(txn);
  saveData(data);
  txnForm.reset();
  setTodayDate();
  render();
});
// ======= progress bar======
function updateSavingsBarColor(progress) {
  if (progress < 30) {
    savingsProgressBar.style.background = '#d9534f'; // red
  } else if (progress < 70) {
    savingsProgressBar.style.background = '#fbbf24'; // orange
  } else {
    savingsProgressBar.style.background = '#2f9d72'; // green
  }
}
// =============== Render ===================
function render() {
  const data = loadData();

  let income = 0, spent = 0, savings = 0, invest = 0;

  data.txns.forEach(t => {
    if (t.type === 'income') income += t.amount;
    else if (t.type === 'expense') spent += t.amount;
    else if (t.type === 'saving') savings += t.amount;
    else if (t.type === 'saving-withdrawal') savings -= t.amount;
    else if (t.type === 'investment') invest += t.amount;
  });

  const savingsGoal = parseFloat(data.savingsGoal) || 0;
  const remaining = income - spent - invest - savings;

  totalIncomeEl.textContent = formatCurrency(income);
  totalSpentEl.textContent = formatCurrency(spent);
  remainingBalanceEl.textContent = formatCurrency(remaining);
  totalSavedEl.textContent = formatCurrency(savings);
  totalInvestedEl.textContent = formatCurrency(invest);

  let progress = savingsGoal > 0 ? (savings / savingsGoal) * 100 : 0;
  progress = Math.max(0, Math.min(progress, 100));
  savingsProgressBar.style.width = progress + '%';
  updateSavingsBarColor(progress);
  savingsProgressText.textContent = savingsGoal
    ? `${progress.toFixed(1)}% of ₹${savingsGoal} saved`
    : 'No savings goal set.';

  txnsList.innerHTML = '';
  data.txns.forEach((t, i) => {
    const el = document.createElement('div');
    el.className = 'txn-item';
    el.innerHTML = `
      <div>
        <strong>${t.desc}</strong><br>
        <span class="txn-meta">${t.date} • ${t.type}</span>
      </div>
      <div>${formatCurrency(t.amount)}</div>
    `;
    el.addEventListener('dblclick', () => {
      data.txns.splice(i, 1);
      saveData(data);
      render();
    });
    txnsList.appendChild(el);
  });

  goalsList.innerHTML = '';
  data.goals.forEach((g, i) => {
    const el = document.createElement('div');
    el.className = 'goal-item';
    el.innerHTML = `
      <input type="checkbox" ${g.done ? 'checked' : ''}>
      <span>${g.text}</span>
    `;
    el.querySelector('input').addEventListener('change', e => {
      data.goals[i].done = e.target.checked;
      saveData(data);
    });
    goalsList.appendChild(el);
  });

  savingsGoalInput.value = data.savingsGoal || '';
  investmentsInput.value = data.investments || '';
  affirmationEl.value = data.affirmation || '';

  renderCharts(income, spent, savings, invest);
}
// =============== Savings Goal ===================

savingsGoalInput.addEventListener('change', () => {
  const data = loadData();
  data.savingsGoal = parseFloat(savingsGoalInput.value) || 0;
  saveData(data);
  render();
});
// =============== Goals ===================

addGoalBtn.addEventListener('click', () => {
  const data = loadData();
  if (!newGoalInput.value.trim()) return;

  data.goals.push({
    text: newGoalInput.value.trim(),
    done: false
  });

  saveData(data);
  newGoalInput.value = '';
  render();
});
// =============== Charts ===================
function renderCharts(income, spent, saved, invest) {
  const ctxP = document.getElementById('pieChart').getContext('2d');
  const ctxB = document.getElementById('barChart').getContext('2d');

  const remaining = income - spent - saved - invest;

  if (pieChart) pieChart.destroy();
  pieChart = new Chart(ctxP, {
    type: 'pie',
    data: {
      labels: ['Remaining', 'Spent', 'Saved', 'Invested'],
      datasets: [{
        data: [remaining, spent, saved, invest],
        backgroundColor: ['#2f9d72', '#d9534f', '#3b82f6', '#fbbf24']
      }]
    },
    options: { plugins: { legend: { display: false } } }
  });

  if (barChart) barChart.destroy();
  const weeks = ['W1', 'W2', 'W3', 'W4'];
  const weekSpent = [0, 0, 0, 0];

  loadData().txns
    .filter(t => t.type === 'expense')
    .forEach(t => {
      const week = Math.min(3, Math.floor((new Date(t.date).getDate() - 1) / 7));
      weekSpent[week] += t.amount;
    });

  barChart = new Chart(ctxB, {
    type: 'bar',
    data: {
      labels: weeks,
      datasets: [{ data: weekSpent, backgroundColor: '#d9534f' }]
    },
    options: { plugins: { legend: { display: false } } }
  });
}

// =============== Theme ===================
function applyTheme(t) {
  if (!t) {
    document.body.style.background = PRESET_BACKGROUNDS.default;
    document.documentElement.style.setProperty('--accent', '#6b4f35');
    document.documentElement.style.setProperty('--note', '#fff8ef');
    return;
  }

  document.body.style.background =
    PRESET_BACKGROUNDS[t.bg] || t.bg || PRESET_BACKGROUNDS.default;

  if (t.accent) document.documentElement.style.setProperty('--accent', t.accent);
  if (t.card) document.documentElement.style.setProperty('--note', t.card);
  localStorage.setItem(themeKey, JSON.stringify(t));
}

applyThemeBtn.addEventListener('click', () => {
  applyTheme({
    bg: bgColorPicker.value,
    accent: accentColor.value,
    card: cardColor.value,
  });
});

resetThemeBtn.addEventListener('click', () => {
  localStorage.removeItem(themeKey);
  applyTheme();
});

window.addEventListener('load', () => {
  const savedTheme = JSON.parse(localStorage.getItem(themeKey));
  if (savedTheme) applyTheme(savedTheme);
  if (savedTheme?.card) cardColor.value = savedTheme.card;
  updateMonthLabel();
  setTodayDate();
});
// =============== Clear & Reset ===================

resetMonthBtn.addEventListener('click', () => {
  if (!confirm('Reset this month?')) return;

  // Remove only current month data
  localStorage.removeItem(getMonthKey());

  // Re-render clean state
  updateMonthLabel();
});

clearAllBtn.addEventListener('click', () => {
  if (!confirm('Clear ALL data for ALL months?')) return;

  localStorage.clear();

  // Re-render current month cleanly
  updateMonthLabel();
});

// ---- Temporary export button (compact, by month) ----
(function () {
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  function monthKeys() {
    var out = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (/^\d{4}-\d{1,2}$/.test(k)) out.push(k);
    }
    out.sort(function (a, b) {
      var A = a.split('-'), B = b.split('-');
      return (A[0] - B[0]) || (A[1] - B[1]);
    });
    return out;
  }

  function parse(v) {
    var x = v;
    for (var i = 0; i < 3 && typeof x === 'string'; i++) {
      try { x = JSON.parse(x); } catch (e) { break; }
    }
    return x;
  }

  function oneLine(s) {
    return String(s == null ? '' : s).replace(/[\r\n]+/g, ' ');
  }

  function label(k) {
    var p = k.split('-');
    return MONTHS[p[1] - 1] + ' ' + p[0];
  }

  function build(keys) {
    var lines = ['NBP1'];
    keys.forEach(function (k) {
      var obj = parse(localStorage.getItem(k));
      if (!obj || typeof obj !== 'object') return;
      var list = obj.txns || obj.transactions || obj.entries || [];
      list.forEach(function (e) {
        var desc = e.desc != null ? e.desc : (e.name || e.note);
        lines.push([oneLine(e.date), oneLine(e.type), Number(e.amount) || 0, oneLine(desc)].join('|'));
      });
      Object.keys(obj).forEach(function (f) {
        if (f === 'txns' || f === 'transactions' || f === 'entries') return;
        lines.push('#|' + k + '|' + f + '|' + JSON.stringify(obj[f]));
      });
    });
    Object.keys(localStorage).forEach(function (k) {
      if (/affirm/i.test(k)) lines.push('#|*|' + k + '|' + JSON.stringify(parse(localStorage.getItem(k))));
    });
    return lines.join('\n');
  }

  function init() {
    var keys = monthKeys();
    var chipButtons = [];
    var currentName = 'All months';

    function btn(text, css) {
      var b = document.createElement('button');
      b.textContent = text;
      b.style.cssText = 'padding:10px 14px;font-size:15px;margin:0 8px 8px 0;border-radius:8px;border:0;background:#eee;color:#222;' + (css || '');
      return b;
    }

    var open = btn('Export data', 'position:fixed;bottom:16px;right:16px;z-index:99999;margin:0;padding:12px 16px;font-size:16px;border-radius:10px;background:#222;color:#fff');

    var box = document.createElement('div');
    box.style.cssText = 'display:none;position:fixed;top:0;left:0;right:0;bottom:0;z-index:100000;background:rgba(0,0,0,.8);padding:4%;box-sizing:border-box;overflow:auto';

    var info = document.createElement('div');
    info.style.cssText = 'color:#fff;font-size:14px;margin-bottom:10px';

    var chips = document.createElement('div');

    var ta = document.createElement('textarea');
    ta.style.cssText = 'width:100%;height:35%;font-size:13px;box-sizing:border-box;margin:4px 0 10px 0';

    var copy = btn('Copy');
    var download = btn('Download file');
    var close = btn('Close');

    function show(ks, name) {
      currentName = name;
      ta.value = build(ks);
      var n = ta.value.split('\n').length - 1;
      info.textContent = name + ' · ' + n + ' lines · ' + ta.value.length + ' characters';
      copy.textContent = 'Copy';
      chipButtons.forEach(function (c) {
        c.el.style.background = c.name === name ? '#ffd54a' : '#eee';
      });
      ta.scrollTop = 0;
    }

    function addChip(name, ks) {
      var b = btn(name);
      b.onclick = function () { show(ks, name); };
      chips.appendChild(b);
      chipButtons.push({ el: b, name: name });
    }

    addChip('All months', keys);
    keys.forEach(function (k) { addChip(label(k), [k]); });

    open.onclick = function () {
      box.style.display = 'block';
      show(keys, 'All months');
    };

    copy.onclick = function () {
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      var done = function () { copy.textContent = 'Copied!'; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).then(done, function () {
          try { document.execCommand('copy'); done(); } catch (e) {}
        });
      } else {
        try { document.execCommand('copy'); done(); } catch (e) {}
      }
    };

    download.onclick = function () {
      var blob = new Blob([ta.value], { type: 'text/plain' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'planner-' + currentName.replace(/\s+/g, '-').toLowerCase() + '.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };

    close.onclick = function () { box.style.display = 'none'; };

    box.appendChild(info);
    box.appendChild(chips);
    box.appendChild(ta);
    box.appendChild(copy);
    box.appendChild(download);
    box.appendChild(close);
    document.body.appendChild(open);
    document.body.appendChild(box);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
