const STORAGE_KEY = 'family_umrah_fund_v2';

function nowStamp() {
  const d = new Date();
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ', ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

const defaultData = {
  settings: { groupName: 'FAMILY UMRAH FUND', adminUser: 'admin', adminPass: 'admin123', editCode: '786786', yearlyTarget: 15000, twoYearBudget: 240000 },
  members: [
    { id: 1, username: 'member1', password: 'umrah123', name: 'Member 1 (Husenbi)', updatedAt: 'Initial' },
    { id: 2, username: 'member2', password: 'umrah123', name: 'Member 2 (Noorjahan)', updatedAt: 'Initial' },
    { id: 3, username: 'member3', password: 'umrah123', name: 'Member 3 (Shahjahan)', updatedAt: 'Initial' },
    { id: 4, username: 'member4', password: 'umrah123', name: 'Member 4 (Safi)', updatedAt: 'Initial' },
    { id: 5, username: 'member5', password: 'umrah123', name: 'Member 5 (Aslam)', updatedAt: 'Initial' },
    { id: 6, username: 'member6', password: 'umrah123', name: 'Member 6 (Nazir)', updatedAt: 'Initial' },
    { id: 7, username: 'member7', password: 'umrah123', name: 'Member 7 (Issac)', updatedAt: 'Initial' },
    { id: 8, username: 'member8', password: 'umrah123', name: 'Member 8', updatedAt: 'Initial' }
  ],
  payments: [],
  transfers: [
    { id: 101, date: '2025-01-10', amount: 50000, recipient: 'Umrah Trip Account', note: '1st Transfer (₹50K)', updatedAt: '07 Dec 2026' },
    { id: 102, date: '2025-01-25', amount: 90000, recipient: 'Umrah Trip Account', note: '2nd Transfer (₹90K)', updatedAt: '07 Dec 2026' },
    { id: 103, date: '2025-02-05', amount: 60000, recipient: 'Umrah Trip Account', note: '3rd Transfer (₹60K)', updatedAt: '07 Dec 2026' }
  ],
  trips: [
    { id: 201, cycle: '2025-2026', family: 'Round 1 Family', ticketCost: 196000, shoppingCost: 4000, notes: '₹1,96,000 tickets + ₹4,000 shopping from ₹2,00,000', updatedAt: '07 Dec 2026' }
  ]
};

let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultData;
let currentUser = null, isAdmin = false, isUnlocked = false, activeYear = '2026';

function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); renderAll(); }

function handleLogin() {
  const u = document.getElementById('loginUser').value.trim().toLowerCase();
  const p = document.getElementById('loginPass').value.trim();
  const err = document.getElementById('loginError');
  if (u === state.settings.adminUser.toLowerCase() && p === state.settings.adminPass) {
    currentUser = 'Admin (Nazir)'; isAdmin = true; isUnlocked = false;
  } else {
    const m = state.members.find(x => x.username.toLowerCase() === u && x.password === p);
    if (!m) { err.classList.remove('hidden'); return; }
    currentUser = m.name; isAdmin = false; isUnlocked = false;
  }
  err.classList.add('hidden');
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('appScreen').classList.remove('hidden');
  document.getElementById('currentUserLabel').textContent = currentUser;
  document.getElementById('adminBadge').classList.toggle('hidden', !isAdmin);
  document.getElementById('unlockAdminBtn').classList.toggle('hidden', !isAdmin);
  document.getElementById('unlockedIndicator').classList.add('hidden');
  renderAll();
}

function logout() {
  currentUser = null; isAdmin = false; isUnlocked = false;
  document.getElementById('appScreen').classList.add('hidden');
  document.getElementById('loginScreen').classList.remove('hidden');
}

function promptAdminCode() {
  const code = prompt('Enter Admin Edit Code (786786):');
  if (code === state.settings.editCode) {
    isUnlocked = true;
    document.getElementById('unlockAdminBtn').classList.add('hidden');
    document.getElementById('unlockedIndicator').classList.remove('hidden');
    renderAll();
  } else if (code !== null) alert('Incorrect edit code.');
}

function changeYear(yr) {
  activeYear = yr;
  document.querySelectorAll('.activeYearText').forEach(el => el.textContent = yr);
  renderAll();
}

function switchTab(tab) {
  ['payments', 'transfers', 'trips', 'settings'].forEach(t => {
    document.getElementById('sec-' + t).classList.toggle('hidden', t !== tab);
    document.getElementById('tab-' + t).className = (t === tab)
      ? 'tab-btn px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-700 text-white'
      : 'tab-btn px-3 py-2 rounded-lg text-xs font-semibold bg-white border';
  });
}

function addPayment() {
  if (!isUnlocked) return;
  const memberId = parseInt(document.getElementById('payMemberSelect').value);
  const amount = parseFloat(document.getElementById('payAmount').value);
  const date = document.getElementById('payDate').value;
  const note = document.getElementById('payNote').value.trim() || 'Contribution';
  if (!amount || !date) return alert('Enter amount and date.');
  state.payments.unshift({ id: Date.now(), memberId, year: date.split('-')[0] || activeYear, amount, date, note, updatedAt: nowStamp() });
  document.getElementById('payAmount').value = ''; document.getElementById('payNote').value = '';
  saveState();
}
function deletePayment(id) { if (isUnlocked && confirm('Delete?')) { state.payments = state.payments.filter(p => p.id !== id); saveState(); } }

function addTransfer() {
  if (!isUnlocked) return;
  const date = document.getElementById('trDate').value, amount = parseFloat(document.getElementById('trAmount').value);
  const recipient = document.getElementById('trRecipient').value.trim(), note = document.getElementById('trNote').value.trim();
  if (!date || !amount || !recipient) return alert('Enter date, amount, and recipient.');
  state.transfers.unshift({ id: Date.now(), date, amount, recipient, note, updatedAt: nowStamp() });
  document.getElementById('trAmount').value = ''; document.getElementById('trRecipient').value = ''; document.getElementById('trNote').value = '';
  saveState();
}
function deleteTransfer(id) { if (isUnlocked && confirm('Delete?')) { state.transfers = state.transfers.filter(t => t.id !== id); saveState(); } }

function addTrip() {
  if (!isUnlocked) return;
  const cycle = document.getElementById('tripCycle').value.trim(), family = document.getElementById('tripFamily').value.trim();
  const ticketCost = parseFloat(document.getElementById('tripTicketCost').value) || 0, shoppingCost = parseFloat(document.getElementById('tripShoppingCost').value) || 0;
  const notes = document.getElementById('tripNotes').value.trim();
  if (!cycle || !family) return alert('Enter cycle and family.');
  state.trips.unshift({ id: Date.now(), cycle, family, ticketCost, shoppingCost, notes, updatedAt: nowStamp() });
  saveState();
}
function deleteTrip(id) { if (isUnlocked && confirm('Delete?')) { state.trips = state.trips.filter(t => t.id !== id); saveState(); } }

function saveGeneralSettings() {
  if (!isUnlocked) return;
  state.settings.groupName = document.getElementById('setGroupName').value.trim() || 'FAMILY UMRAH FUND';
  state.settings.yearlyTarget = parseFloat(document.getElementById('setYearlyTarget').value) || 15000;
  state.settings.twoYearBudget = parseFloat(document.getElementById('setTwoYearBudget').value) || 240000;
  state.settings.editCode = document.getElementById('setEditCode').value.trim() || '786786';
  state.settings.adminPass = document.getElementById('setAdminPass').value.trim() || 'admin123';
  saveState(); alert('Saved!');
}

function saveMemberSettings() {
  if (!isUnlocked) return;
  state.members.forEach(m => {
    const n = document.getElementById('mName_' + m.id).value.trim(), p = document.getElementById('mPass_' + m.id).value.trim();
    if (n && n !== m.name) { m.name = n; m.updatedAt = nowStamp(); }
    if (p && p !== m.password) { m.password = p; m.updatedAt = nowStamp(); }
  });
  saveState(); alert('Members saved!');
}

function fmt(n) { return Number(n || 0).toLocaleString('en-IN'); }

function renderAll() {
  document.getElementById('headerGroupName').textContent = state.settings.groupName;
  document.getElementById('loginGroupTitle').textContent = state.settings.groupName;
  document.getElementById('tableTargetLabel').textContent = fmt(state.settings.yearlyTarget);
  ['addPaymentBox', 'addTransferBox', 'addTripBox', 'adminSettingsPanel'].forEach(id => document.getElementById(id).classList.toggle('hidden', !isUnlocked));
  document.getElementById('nonAdminSettingsNotice').classList.toggle('hidden', isUnlocked);
  document.querySelectorAll('.admin-col').forEach(el => el.classList.toggle('hidden', !isUnlocked));
  document.getElementById('payMemberSelect').innerHTML = state.members.map(m => `<option value="${m.id}">${m.name}</option>`).join('');

  const yearPayments = state.payments.filter(p => p.year === activeYear);
  const yearCollected = yearPayments.reduce((s, p) => s + p.amount, 0);
  const totalCollected = state.payments.reduce((s, p) => s + p.amount, 0);
  const totalSpent = state.trips.reduce((s, t) => s + t.ticketCost + t.shoppingCost, 0);
  document.getElementById('kpiYearCollected').textContent = '₹' + fmt(yearCollected);
  document.getElementById('kpiYearTarget').textContent = 'Target: ₹' + fmt(state.settings.yearlyTarget * state.members.length);
  document.getElementById('kpiTwoYearPool').textContent = '₹' + fmt(state.settings.twoYearBudget);
  document.getElementById('kpiTotalSpent').textContent = '₹' + fmt(totalSpent);
  document.getElementById('kpiNetBalance').textContent = '₹' + fmt(totalCollected - totalSpent);

  document.getElementById('memberProgressBody').innerHTML = state.members.map(m => {
    const mPays = yearPayments.filter(p => p.memberId === m.id);
    const paid = mPays.reduce((s, p) => s + p.amount, 0);
    const pct = Math.min(100, Math.round((paid / state.settings.yearlyTarget) * 100));
    return `<tr><td class="px-4 py-2 font-semibold">${m.name}</td><td class="px-4 py-2 font-bold text-emerald-700">₹${fmt(paid)}</td><td class="px-4 py-2">₹${fmt(Math.max(0, state.settings.yearlyTarget - paid))}</td><td class="px-4 py-2">${pct}%</td><td class="px-4 py-2 text-xs text-slate-500">${mPays.length ? mPays[0].updatedAt : m.updatedAt}</td></tr>`;
  }).join('');

  document.getElementById('paymentHistoryBody').innerHTML = yearPayments.length ? yearPayments.map(p => {
    const mem = state.members.find(m => m.id === p.memberId);
    return `<tr><td class="px-4 py-2">${mem ? mem.name : ''}</td><td class="px-4 py-2 font-bold text-emerald-700">₹${fmt(p.amount)}</td><td class="px-4 py-2">${p.date}</td><td class="px-4 py-2">${p.note}</td><td class="px-4 py-2 text-xs text-slate-500">${p.updatedAt}</td><td class="px-4 py-2 ${isUnlocked ? '' : 'hidden'}"><button type="button" onclick="deletePayment(${p.id})" class="text-red-600 text-xs">Delete</button></td></tr>`;
  }).join('') : `<tr><td colspan="6" class="px-4 py-4 text-center text-slate-400">No payments for ${activeYear}.</td></tr>`;

  document.getElementById('totalTransferredLabel').textContent = fmt(state.transfers.reduce((s, t) => s + t.amount, 0));
  document.getElementById('transferHistoryBody').innerHTML = state.transfers.map(t => `<tr><td class="px-4 py-2 font-semibold">${t.date}</td><td class="px-4 py-2 font-bold text-emerald-700">₹${fmt(t.amount)}</td><td class="px-4 py-2">${t.recipient}</td><td class="px-4 py-2">${t.note}</td><td class="px-4 py-2 text-xs text-slate-500">${t.updatedAt}</td><td class="px-4 py-2 ${isUnlocked ? '' : 'hidden'}"><button type="button" onclick="deleteTransfer(${t.id})" class="text-red-600 text-xs">Delete</button></td></tr>`).join('');

  document.getElementById('tripHistoryBody').innerHTML = state.trips.map(t => `<tr><td class="px-4 py-2 font-semibold">${t.cycle}</td><td class="px-4 py-2 font-bold">${t.family}</td><td class="px-4 py-2">₹${fmt(t.ticketCost)}</td><td class="px-4 py-2">₹${fmt(t.shoppingCost)}</td><td class="px-4 py-2 font-bold text-amber-700">₹${fmt(t.ticketCost + t.shoppingCost)}</td><td class="px-4 py-2 text-xs">${t.notes}</td><td class="px-4 py-2 text-xs text-slate-500">${t.updatedAt}</td><td class="px-4 py-2 ${isUnlocked ? '' : 'hidden'}"><button type="button" onclick="deleteTrip(${t.id})" class="text-red-600 text-xs">Delete</button></td></tr>`).join('');

  if (isUnlocked) {
    document.getElementById('setGroupName').value = state.settings.groupName;
    document.getElementById('setYearlyTarget').value = state.settings.yearlyTarget;
    document.getElementById('setTwoYearBudget').value = state.settings.twoYearBudget;
    document.getElementById('setEditCode').value = state.settings.editCode;
    document.getElementById('setAdminPass').value = state.settings.adminPass;
    document.getElementById('memberSettingsList').innerHTML = state.members.map(m => `<div class="p-2 border rounded bg-slate-50"><p class="text-xs font-bold mb-1">${m.username}</p><div class="grid grid-cols-2 gap-2"><input type="text" id="mName_${m.id}" value="${m.name}" class="px-2 py-1 border rounded text-xs" /><input type="text" id="mPass_${m.id}" value="${m.password}" class="px-2 py-1 border rounded text-xs" /></div></div>`).join('');
  }
}

function downloadPDF() {
  const secs = ['sec-payments', 'sec-transfers', 'sec-trips'];
  const prev = secs.map(id => document.getElementById(id).classList.contains('hidden'));
  secs.forEach(id => document.getElementById(id).classList.remove('hidden'));
  html2pdf().set({ margin: 0.3, filename: `Family_Umrah_Fund_${activeYear}.pdf`, html2canvas: { scale: 2 }, jsPDF: { unit: 'in', format: 'a4', orientation: 'landscape' } })
    .from(document.getElementById('pdfExportArea')).save().then(() => secs.forEach((id, i) => document.getElementById(id).classList.toggle('hidden', prev[i])));
}

function exportBackup() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
  a.download = `umrah_backup_${new Date().toISOString().slice(0, 10)}.json`; a.click();
}

function importBackup(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = ev => { const p = JSON.parse(ev.target.result); if (p.settings && p.members) { state = p; saveState(); alert('Restored!'); } };
  r.readAsText(f);
}
