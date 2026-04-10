const K = { u: 'ptx_users', s: 'ptx_session', e: 'ptx_events', n: 'ptx_notices', l: 'ptx_logs', g: 'ptx_grades', a: 'ptx_attend', t: 'ptx_tasks' };

const DATA_VER = 'v10';
(function () {
  if (localStorage.getItem('ptx_ver') !== DATA_VER) {
    Object.keys(localStorage).filter(k => k.startsWith('ptx_')).forEach(k => localStorage.removeItem(k));
    sessionStorage.removeItem('ptx_session');
    localStorage.setItem('ptx_ver', DATA_VER);
  }
})();

const LS = {
  get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
  getS(k) { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } },
  setS(k, v) { sessionStorage.setItem(k, JSON.stringify(v)); },
  delS(k) { sessionStorage.removeItem(k); }
};

function getUsers() {
  let u = LS.get(K.u);
  if (!u || !u.length) {
    u = [
      { uid: '#ADM-001', name: 'Ma. Tricia C. Dela Cruz', email: 'tricia.dc@portalyx.edu', password: 'tricia@admin', role: 'admin', status: 'active', lastActive: 'Just now', gender: 'female' },
      { uid: '#REG-001', name: 'Ma. Ericka Mae Arellano', email: 'ericka.a@portalyx.edu', password: 'ericka@reg', role: 'registrar', status: 'active', lastActive: '1 hour ago', gender: 'female' },
      { uid: '#FAC-001', name: 'Nadine Tenorio', email: 'nadia.t@portalyx.edu', password: 'nadia@fac', role: 'faculty', status: 'active', lastActive: '3 hours ago', gender: 'female' },
      { uid: '#STU-001', name: 'Marc Lean N. Cubero', email: 'mrcln.c@portalyx.edu', password: 'mrc@stu', role: 'student', status: 'active', lastActive: '2 hours ago', gender: 'male', programType: 'college', strand: 'Diploma in Information Technology (DIT)', yearLevel: '2nd Year' },
      { uid: '#STU-002', name: 'Aira Mae Santos', email: 'aira.s@portalyx.edu', password: 'aira@stu', role: 'student', status: 'active', lastActive: 'Yesterday', gender: 'female', programType: 'shs', strand: 'TVL – Programming', yearLevel: 'Grade 12' },
      { uid: '#STU-003', name: 'Renz Aldrin Bautista', email: 'renz.b@portalyx.edu', password: 'renz@stu', role: 'student', status: 'active', lastActive: '2 days ago', gender: 'male', programType: 'tesda', strand: 'Computer Hardware Servicing NC II', yearLevel: 'N/A' },
      { uid: '#STU-004', name: 'Lovely Faye Reyes', email: 'lovely.r@portalyx.edu', password: 'lovely@stu', role: 'student', status: 'active', lastActive: '3 days ago', gender: 'female', programType: 'shs', strand: 'TVL – Cookery', yearLevel: 'Grade 11' },
      { uid: '#STU-005', name: 'Joshua Dominic Pascual', email: 'josh.p@portalyx.edu', password: 'josh@stu', role: 'student', status: 'active', lastActive: '1 week ago', gender: 'male', programType: 'college', strand: 'BS Business Administration', yearLevel: '1st Year' },
    ];
    LS.set(K.u, u);
  }
  return u;
}

function saveUsers(u) { LS.set(K.u, u); }

// Returns true if student is a TESDA trainee (uses CO/NYC system)
function isTesda(uid) {
  const u = getUsers().find(x => x.uid === uid);
  return u && u.programType === 'tesda';
}

// Calculate 4-period average
function calcAvg(g) {
  const vals = [g.prelim, g.midterm, g.prefinals, g.finals].filter(v => v !== null && v !== undefined);
  return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
}

// Determine remarks from 4-period average
function calcRemarks(g) {
  if (g.remarks) return g.remarks; // manual override
  const avg = calcAvg(g);
  if (avg === null) return 'inc';
  return avg >= 75 ? 'pass' : 'fail';
}

function getGrades(uid) {
  const all = LS.get(K.g) || {};
  if (all[uid]) return all[uid];

  // TESDA students use CO/NYC competency-based assessment
  // structure: { unit, criteria, rating: 'CO'|'NYC'|'pending', dateAssessed }
  const tesdaDefaults = {
    '#STU-003': [
      { unit: 'Install and Configure Computer Systems', criteria: 'PC components properly installed and configured per specifications', rating: 'CO', dateAssessed: '2025-05-10' },
      { unit: 'Set Up Computer Networks', criteria: 'Network devices connected and configured; internet connectivity established', rating: 'CO', dateAssessed: '2025-05-17' },
      { unit: 'Diagnose and Troubleshoot Computer Systems', criteria: 'Faults identified and resolved using appropriate diagnostic tools', rating: 'NYC', dateAssessed: '2025-06-03' },
      { unit: 'Maintain and Repair Computer Systems', criteria: 'Preventive maintenance performed; hardware repaired or replaced', rating: 'pending', dateAssessed: null },
      { unit: 'Perform Mensuration and Calculation', criteria: 'Accurate measurements and calculations applied in CHS tasks', rating: 'CO', dateAssessed: '2025-04-28' },
    ],
  };
  if (tesdaDefaults[uid]) return tesdaDefaults[uid];

  // College & SHS: 4-period grading (Prelim, Midterm, Pre-Finals, Finals)
  const defaults = {
    '#STU-001': [
      { subject: 'Data Structures & Algorithms',     prelim: 84, midterm: 86, prefinals: 88, finals: 89, remarks: 'pass' },
      { subject: 'Web Systems & Technologies',       prelim: 89, midterm: 91, prefinals: 93, finals: 94, remarks: 'pass' },
      { subject: 'Database Management',              prelim: 80, midterm: 79, prefinals: 76, finals: 75, remarks: 'pass' },
      { subject: 'Mathematics in the Modern World',  prelim: 74, midterm: 72, prefinals: 70, finals: 68, remarks: 'fail' },
      { subject: 'Physical Education 2',             prelim: 91, midterm: 92, prefinals: 92, finals: 93, remarks: 'pass' },
      { subject: 'Purposive Communication',          prelim: 83, midterm: 85, prefinals: 86, finals: 88, remarks: 'pass' },
    ],
    '#STU-002': [
      { subject: 'Empowerment Technologies',         prelim: 86, midterm: 88, prefinals: 90, finals: 91, remarks: 'pass' },
      { subject: 'Earth and Life Science',           prelim: 80, midterm: 82, prefinals: 84, finals: 85, remarks: 'pass' },
      { subject: 'Programming (Java)',               prelim: 88, midterm: 90, prefinals: 92, finals: 93, remarks: 'pass' },
      { subject: 'Physical Education 3',             prelim: 94, midterm: 95, prefinals: 96, finals: 96, remarks: 'pass' },
      { subject: 'Contemporary Philippine Arts',     prelim: 76, midterm: 78, prefinals: 79, finals: 80, remarks: 'pass' },
      { subject: 'Practical Research 2',             prelim: 82, midterm: 84, prefinals: 86, finals: 87, remarks: 'pass' },
    ],
    '#STU-004': [
      { subject: 'Cookery NC II',              prelim: 87, midterm: 88, prefinals: 89, finals: 90, remarks: 'pass' },
      { subject: 'Food & Beverage Services',   prelim: 83, midterm: 85, prefinals: 87, finals: 88, remarks: 'pass' },
      { subject: 'Bread & Pastry Production',  prelim: 90, midterm: 91, prefinals: 92, finals: 93, remarks: 'pass' },
      { subject: 'Personal Development',       prelim: 88, midterm: 89, prefinals: 89, finals: 90, remarks: 'pass' },
      { subject: 'Oral Communication',         prelim: 81, midterm: 83, prefinals: 84, finals: 85, remarks: 'pass' },
    ],
    '#STU-005': [
      { subject: 'Principles of Marketing',    prelim: 76, midterm: 77, prefinals: 79, finals: 80, remarks: 'pass' },
      { subject: 'Business Mathematics',       prelim: 72, midterm: 70, prefinals: 67, finals: 65, remarks: 'fail' },
      { subject: 'Business Communication',     prelim: 83, midterm: 85, prefinals: 87, finals: 88, remarks: 'pass' },
      { subject: 'Financial Accounting',       prelim: 73, midterm: 74, prefinals: 76, finals: 78, remarks: 'pass' },
      { subject: 'NSTP 1',                     prelim: 91, midterm: 92, prefinals: 93, finals: 94, remarks: 'pass' },
    ],
  };
  return defaults[uid] || [];
}

function getAttendance(uid) {
  const all = LS.get(K.a) || {};
  if (all[uid]) return all[uid];
  const defaults = {
    '#STU-001': [
      { date: '2025-06-03', status: 'present' }, { date: '2025-06-04', status: 'absent' },
      { date: '2025-06-05', status: 'present' }, { date: '2025-06-06', status: 'present' },
      { date: '2025-06-09', status: 'present' }, { date: '2025-06-10', status: 'late' },
      { date: '2025-06-11', status: 'present' }, { date: '2025-06-12', status: 'absent' },
    ],
    '#STU-002': [
      { date: '2025-06-03', status: 'present' }, { date: '2025-06-04', status: 'present' },
      { date: '2025-06-05', status: 'late' }, { date: '2025-06-06', status: 'present' },
      { date: '2025-06-09', status: 'absent' }, { date: '2025-06-10', status: 'present' },
      { date: '2025-06-11', status: 'present' }, { date: '2025-06-12', status: 'present' },
      { date: '2025-06-13', status: 'late' }, { date: '2025-06-16', status: 'present' },
      { date: '2025-06-17', status: 'present' }, { date: '2025-06-18', status: 'absent' },
      { date: '2025-06-19', status: 'present' }, { date: '2025-06-20', status: 'present' },
    ],
    '#STU-003': [
      { date: '2025-06-03', status: 'present' }, { date: '2025-06-04', status: 'present' },
      { date: '2025-06-05', status: 'present' }, { date: '2025-06-06', status: 'absent' },
      { date: '2025-06-09', status: 'late' }, { date: '2025-06-10', status: 'present' },
    ],
    '#STU-004': [
      { date: '2025-06-03', status: 'present' }, { date: '2025-06-04', status: 'present' },
      { date: '2025-06-05', status: 'present' }, { date: '2025-06-06', status: 'present' },
      { date: '2025-06-09', status: 'present' }, { date: '2025-06-10', status: 'present' },
      { date: '2025-06-11', status: 'late' }, { date: '2025-06-12', status: 'present' },
      { date: '2025-06-13', status: 'present' }, { date: '2025-06-16', status: 'absent' },
    ],
    '#STU-005': [
      { date: '2025-06-03', status: 'absent' }, { date: '2025-06-04', status: 'present' },
      { date: '2025-06-05', status: 'present' }, { date: '2025-06-06', status: 'late' },
      { date: '2025-06-09', status: 'present' }, { date: '2025-06-10', status: 'absent' },
      { date: '2025-06-11', status: 'present' }, { date: '2025-06-12', status: 'present' },
    ],
  };
  return defaults[uid] || [];
}

function getTasks(uid) {
  const all = LS.get(K.t) || {};
  if (all[uid]) return all[uid];
  const defaults = {
    '#STU-001': [
      { id: 1, type: 'project', subject: 'Web Systems & Technologies', title: 'Portfolio Website Final Output', due: '2025-07-10', submitted: false },
      { id: 2, type: 'activity', subject: 'Database Management', title: 'Lab Exercise 5 – SQL Joins', due: '2025-06-22', submitted: false },
      { id: 3, type: 'quiz', subject: 'Mathematics in the Modern World', title: 'Long Quiz 2 – Statistics', due: '2025-06-18', submitted: false },
      { id: 4, type: 'activity', subject: 'Purposive Communication', title: 'Reflection Paper No. 3', due: '2025-06-25', submitted: false },
      { id: 5, type: 'project', subject: 'Data Structures & Algorithms', title: 'Final Project – Linked List Implementation', due: '2025-07-20', submitted: false },
    ],
    '#STU-002': [
      { id: 1, type: 'activity', subject: 'Programming (Java)', title: 'Activity 4 – Arrays and Loops', due: '2025-06-28', submitted: false },
      { id: 2, type: 'project', subject: 'Practical Research 2', title: 'Final Research Paper Draft', due: '2025-07-05', submitted: false },
      { id: 3, type: 'quiz', subject: 'Earth and Life Science', title: 'Quiz 3 – Ecosystems', due: '2025-06-20', submitted: false },
      { id: 4, type: 'activity', subject: 'Empowerment Technologies', title: 'Activity 2 – HTML Forms', due: '2025-06-15', submitted: true },
    ],
    '#STU-003': [
      { id: 1, type: 'activity', subject: 'Troubleshooting & Maintenance', title: 'Hands-on Activity 3 – BIOS Setup', due: '2025-06-20', submitted: false },
      { id: 2, type: 'project', subject: 'Computer Hardware Servicing Theory', title: 'PC Assembly Report', due: '2025-07-01', submitted: false },
    ],
    '#STU-004': [
      { id: 1, type: 'activity', subject: 'Bread & Pastry Production', title: 'Practical Demo – Chiffon Cake', due: '2025-06-25', submitted: false },
      { id: 2, type: 'quiz', subject: 'Oral Communication', title: 'Speech Delivery Assessment', due: '2025-06-27', submitted: false },
      { id: 3, type: 'project', subject: 'Cookery NC II', title: 'Recipe Portfolio Compilation', due: '2025-07-08', submitted: false },
    ],
    '#STU-005': [
      { id: 1, type: 'activity', subject: 'Business Mathematics', title: 'Problem Set 4', due: '2025-06-19', submitted: false },
      { id: 2, type: 'project', subject: 'Principles of Marketing', title: 'Marketing Plan – Midterm Output', due: '2025-07-03', submitted: false },
      { id: 3, type: 'activity', subject: 'Financial Accounting', title: 'Journal Entry Exercise 6', due: '2025-06-23', submitted: false },
    ],
  };
  return defaults[uid] || [];
}

function getEvents() {
  let e = LS.get(K.e);
  if (!e) {
    const y = new Date().getFullYear();
    e = [
      { id: 1, title: 'Enrollment Period', date: `${y}-06-02`, time: '08:00', cat: 'All Students', color: '#4caf50' },
      { id: 2, title: 'TESDA NC Assessment', date: `${y}-06-15`, time: '07:00', cat: 'TVL / TESDA Students', color: '#2196f3' },
      { id: 3, title: 'Foundation Day', date: `${y}-07-10`, time: '09:00', cat: 'All', color: '#e91e63' },
      { id: 4, title: 'Midterm Exams', date: `${y}-08-04`, time: '07:30', cat: 'College Students', color: '#ff9800' },
      { id: 5, title: 'Sports Fest', date: `${y}-08-20`, time: '08:00', cat: 'All Students', color: '#9c27b0' },
      { id: 6, title: 'Recognition Day', date: `${y}-10-01`, time: '09:00', cat: 'All', color: '#f9e84d' },
      { id: 7, title: 'Final Examinations', date: `${y}-10-20`, time: '07:30', cat: 'College Students', color: '#ff9800' },
      { id: 8, title: 'Christmas Party', date: `${y}-12-19`, time: '13:00', cat: 'All', color: '#e91e63' },
    ];
    LS.set(K.e, e);
  }
  return e;
}

function saveEvents(e) { LS.set(K.e, e); }

function getNotices() {
  let n = LS.get(K.n);
  if (!n) {
    n = [
      { id: 1, icon: '📢', title: 'Enrollment for SY 2025–2026 is Now Open', by: 'Registrar\'s Office', body: 'Enrollment for School Year 2025–2026 is officially open for new, old, and transferee students. Please bring the following: Form 138 / Report Card, PSA Birth Certificate, 2x2 ID photos, and Certificate of Good Moral Character. Office hours: Monday to Friday, 8:00 AM – 5:00 PM.' },
      { id: 2, icon: '💰', title: 'Tuition Fee Payment Deadlines', by: 'Accounting Office', body: 'To avoid late payment penalties, please settle your tuition fees on or before the deadline. You may pay in full or on an installment basis. Receipts must be presented to your respective program head. Scholarship and financial aid applications are also ongoing — inquire at the registrar\'s office.' },
      { id: 3, icon: '🏆', title: 'TESDA NC Assessment Schedule Released', by: 'Academic Affairs Office', body: 'The TESDA National Certificate assessments are now scheduled. Students enrolled in NC II and NC IV programs must coordinate with their program heads for their specific assessment dates. Attendance is mandatory. Bring your school ID and competency portfolio.' },
      { id: 4, icon: '🏥', title: 'Medical Certificate Submission Required', by: 'School Clinic', body: 'All students are required to submit an updated medical certificate before the start of the semester. You may get a medical certificate from any licensed physician. The school clinic is open Monday to Friday from 8:00 AM to 4:00 PM for health consultations and assistance.' },
      { id: 5, icon: '🎉', title: 'Foundation Day Celebration – Save the Date!', by: 'SSG President', body: 'Our annual Foundation Day celebration is coming! Expect exciting competitions, cultural presentations, food stalls, and recognition of outstanding students and faculty. All students and staff are encouraged to participate. More details will be announced soon — watch the bulletin board!' },
    ];
    LS.set(K.n, n);
  }
  return n;
}

function saveNotices(n) { LS.set(K.n, n); }

function getLogs() { return LS.get(K.l) || []; }

function addLog(ico, cls, action, detail) {
  const logs = getLogs();
  logs.unshift({ ico, cls, action, detail, time: new Date().toLocaleString('en-PH') });
  LS.set(K.l, logs.slice(0, 80));
}

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.dash-page').forEach(p => p.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
}

function applyRoleNav(role) {
  const isStudent = role === 'student';
  const isFaculty = role === 'faculty';
  const isStaff = !isStudent;
  // Admin & Registrar: show User Management; Faculty: hide it (they just view grades)
  document.getElementById('nav-um').style.display = (isStaff && !isFaculty) ? '' : 'none';
  document.getElementById('nav-stulist').style.display = isStaff ? '' : 'none';
  document.getElementById('nav-myacad').style.display = isStudent ? '' : 'none';
  document.getElementById('nav-staff').style.display = isStaff ? '' : 'none';
  document.getElementById('nav-logs').style.display = isStaff ? '' : 'none';
}

document.getElementById('loginForm').addEventListener('submit', function (e) {
  e.preventDefault();
  const id = document.getElementById('li-id').value.trim();
  const pw = document.getElementById('li-pw').value;
  const role = document.getElementById('li-role').value;
  if (!id || !pw) { toast('⚠️ Please fill in all fields'); return; }
  if (!role) { toast('⚠️ Please select your role'); return; }
  const users = getUsers();
  const match = users.find(u =>
    (u.email.toLowerCase() === id.toLowerCase() || u.uid.toLowerCase() === id.toLowerCase())
    && u.password === pw && u.role === role && u.status !== 'inactive'
  );
  if (!match) { toast('❌ Wrong credentials or role. Try again.'); return; }
  if (match.status === 'pending') { toast('⏳ Your account is pending approval. Contact the admin.'); return; }
  match.lastActive = 'Just now';
  saveUsers(users);
  LS.setS(K.s, match);
  applyHeader(match);
  applyRoleNav(match.role);
  addLog('🔐', 'ico-login', match.name + ' signed in', 'Role: ' + match.role);
  openDash(match);
  toast('✅ Welcome, ' + match.name.split(' ')[0] + '!');
});

document.getElementById('signupForm').addEventListener('submit', function (e) {
  e.preventDefault();
  const email = document.getElementById('su-email').value.trim();
  const name = document.getElementById('su-name').value.trim();
  const sid = document.getElementById('su-sid').value.trim();
  const pw = document.getElementById('su-pw').value;
  const cf = document.getElementById('su-cf').value;
  if (!email || !name || !sid || !pw || !cf) { toast('⚠️ Please fill in all fields'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast('⚠️ Enter a valid email address'); return; }
  if (pw.length < 6) { toast('⚠️ Password must be at least 6 characters'); return; }
  if (pw !== cf) { toast('❌ Passwords do not match'); return; }
  const users = getUsers();
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) { toast('⚠️ That email is already registered'); return; }
  const uid = '#STU-' + String(users.filter(u => u.role === 'student').length + 1).padStart(3, '0');
  const newUser = { uid, name, email, password: pw, role: 'student', status: 'pending', lastActive: 'Just now', gender: 'unknown', idNum: sid, programType: 'shs', strand: 'Not set', yearLevel: 'Not set' };
  users.push(newUser);
  saveUsers(users);
  addLog('✅', 'ico-add', name + ' created an account', 'Pending approval — Role: student');
  toast('🎉 Account created! Please wait for admin approval, then sign in.');
  this.reset();
  document.getElementById('li-id').value = email;
  document.getElementById('li-role').value = 'student';
  showPage('loginPage');
});

function doLogout() {
  const s = LS.getS(K.s);
  if (s) addLog('🚪', 'ico-login', s.name + ' signed out', 'Session ended');
  LS.delS(K.s);
  showPage('loginPage');
  document.getElementById('loginForm').reset();
  toast('👋 Logged out successfully');
}

function applyHeader(u) {
  const init = u.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  document.getElementById('hAv').textContent = init;
  document.getElementById('hName').textContent = u.name;
  document.getElementById('hRole').textContent = u.role.charAt(0).toUpperCase() + u.role.slice(1);
}

function openDash(user) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.dash-page').forEach(p => p.classList.remove('active'));
  document.getElementById('dashboardPage').classList.add('active');
  document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
  document.getElementById('dashView').classList.add('active');
  document.querySelectorAll('.ni').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.ni')[0].classList.add('active');
  document.getElementById('pgTitle').textContent = 'Dashboard';
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const u = user || LS.getS(K.s);
      updateStats(u);
      renderCalendar();
      renderEvents();
      renderNotices();
    });
  });
}

window.addEventListener('DOMContentLoaded', function () {
  const s = LS.getS(K.s);
  if (s) {
    applyHeader(s);
    applyRoleNav(s.role);
    openDash(s);
  }
});

function switchView(v) {
  document.querySelectorAll('.view').forEach(el => { el.classList.remove('active'); });
  document.querySelectorAll('.ni').forEach(el => el.classList.remove('active'));
  const map = {
    dash: 'dashView', um: 'umView', stulist: 'stulistView',
    myacad: 'myacadView', staff: 'staffView', logs: 'logsView', settings: 'settingsView'
  };
  const titles = {
    dash: 'Dashboard', um: 'User Management', stulist: 'Student List',
    myacad: 'My Academics', staff: 'Staff & Programs', logs: 'Audit Logs', settings: 'Settings'
  };
  const el = document.getElementById(map[v]);
  if (el) el.classList.add('active');
  document.getElementById('pgTitle').textContent = titles[v] || v;

  const navMap = { dash: 0, um: 1, stulist: 2, myacad: 2, staff: 3, logs: 4 };
  const nis = document.querySelectorAll('.ni');
  const navEl = document.getElementById('nav-' + v);
  if (navEl) navEl.classList.add('active');
  else if (navMap[v] !== undefined && nis[navMap[v]]) nis[navMap[v]].classList.add('active');

  const s = LS.getS(K.s);
  if (v === 'dash') {
    requestAnimationFrame(() => { updateStats(s); renderCalendar(); renderEvents(); renderNotices(); });
  }
  if (v === 'um') { currentPg = 1; renderTable(); }
  if (v === 'stulist') renderStudentList();
  if (v === 'myacad' && s) renderMyAcademics(s);
  if (v === 'logs') renderLogs();
}

function updateStats(user) {
  try {
    const u = getUsers();
    const s = user || LS.getS(K.s);
    const isStudent = s && s.role === 'student';

    if (isStudent) {
      const grades = getGrades(s.uid);
      const tasks = getTasks(s.uid);
      const attend = getAttendance(s.uid);
      const pending = tasks.filter(t => !t.submitted).length;
      const present = attend.filter(a => a.status === 'present').length;
      const absent = attend.filter(a => a.status === 'absent').length;
      const late = attend.filter(a => a.status === 'late').length;

      const passed = isTesda(s.uid)
        ? grades.filter(g => g.rating === 'CO').length
        : grades.filter(g => calcRemarks(g) === 'pass').length;
      const failed = isTesda(s.uid)
        ? grades.filter(g => g.rating === 'NYC').length
        : grades.filter(g => calcRemarks(g) === 'fail').length;
      const inc = isTesda(s.uid)
        ? grades.filter(g => g.rating === 'pending').length
        : grades.filter(g => calcRemarks(g) === 'inc').length;

      const el = id => document.getElementById(id);
      if (el('s-adm')) { el('s-adm').textContent = passed; document.querySelector('#statsRow .stat:nth-child(1) .slbl').textContent = 'Subjects Passed'; document.querySelector('#statsRow .stat:nth-child(1) .sico').textContent = '✅'; }
      if (el('s-reg')) { el('s-reg').textContent = failed; document.querySelector('#statsRow .stat:nth-child(2) .slbl').textContent = 'Subjects Failed'; document.querySelector('#statsRow .stat:nth-child(2) .sico').textContent = '❌'; }
      if (el('s-fac')) { el('s-fac').textContent = pending; document.querySelector('#statsRow .stat:nth-child(3) .slbl').textContent = 'Pending Tasks'; document.querySelector('#statsRow .stat:nth-child(3) .sico').textContent = '📝'; }
      if (el('s-stu')) { el('s-stu').textContent = present + '/' + (present + absent + late); document.querySelector('#statsRow .stat:nth-child(4) .slbl').textContent = 'Days Present'; document.querySelector('#statsRow .stat:nth-child(4) .sico').textContent = '📅'; }

      renderStudentGradeCard(s);
    } else {
      const adm = u.filter(x => x.role === 'admin').length;
      const reg = u.filter(x => x.role === 'registrar').length;
      const fac = u.filter(x => x.role === 'faculty').length;
      const stu = u.filter(x => x.role === 'student' && x.status === 'active').length;
      const el = id => document.getElementById(id);
      if (el('s-adm')) { el('s-adm').textContent = adm; document.querySelector('#statsRow .stat:nth-child(1) .slbl').textContent = 'Administrators'; document.querySelector('#statsRow .stat:nth-child(1) .sico').textContent = '🛡️'; }
      if (el('s-reg')) { el('s-reg').textContent = reg; document.querySelector('#statsRow .stat:nth-child(2) .slbl').textContent = 'Registrars'; document.querySelector('#statsRow .stat:nth-child(2) .sico').textContent = '🎓'; }
      if (el('s-fac')) { el('s-fac').textContent = fac; document.querySelector('#statsRow .stat:nth-child(3) .slbl').textContent = 'Faculty Members'; document.querySelector('#statsRow .stat:nth-child(3) .sico').textContent = '👨‍🏫'; }
      if (el('s-stu')) { el('s-stu').textContent = stu; document.querySelector('#statsRow .stat:nth-child(4) .slbl').textContent = 'Students Enrolled'; document.querySelector('#statsRow .stat:nth-child(4) .sico').textContent = '👥'; }

      const stuAll = u.filter(x => x.role === 'student');
      const female = stuAll.filter(x => x.gender === 'female').length;
      const male = stuAll.filter(x => x.gender === 'male').length;
      const total = stuAll.length || 1;
      const deg = Math.round((female / total) * 360);

      document.getElementById('dashLeftTitle').textContent = 'Enrollment';
      // Restore donut chart if student session replaced it with grade card
      const lc = document.getElementById('dashLeftContent');
      if (lc && !lc.querySelector('.cwrap')) {
        lc.innerHTML = `
          <div class="cwrap">
            <div class="donut">
              <div class="donut-in"><span class="dlbl">Enrolled</span><span class="dval" id="ch-total">0</span></div>
            </div>
            <div class="leg">
              <div class="li"><div class="ld" style="background:#e91e63;"></div>
                <div><div class="ll">Female</div><div class="lv" id="ch-f">0</div></div>
              </div>
              <div class="li"><div class="ld" style="background:#1976d2;"></div>
                <div><div class="ll">Male</div><div class="lv" id="ch-m">0</div></div>
              </div>
            </div>
          </div>`;
      }
      const elGet = id => document.getElementById(id);
      if (elGet('ch-total')) elGet('ch-total').textContent = stuAll.length;
      if (elGet('ch-f')) elGet('ch-f').textContent = female;
      if (elGet('ch-m')) elGet('ch-m').textContent = male;
      const donut = document.querySelector('.donut');
      if (donut) donut.style.background = `conic-gradient(#e91e63 0deg ${deg}deg, #1976d2 ${deg}deg 360deg)`;
    }
  } catch (err) { console.warn('updateStats error:', err); }
}

function gradeColor(g) {
  if (g === null || g === undefined) return '#888';
  if (g >= 90) return '#2e7d32';
  if (g >= 80) return '#1565c0';
  if (g >= 75) return '#e65100';
  return '#c62828';
}

function renderStudentGradeCard(s) {
  const grades = getGrades(s.uid);
  document.getElementById('dashLeftTitle').textContent = 'My Grades';

  if (!grades.length) {
    document.getElementById('dashLeftContent').innerHTML = '<p class="no-items">No grade records found.</p>';
    return;
  }

  // TESDA: show competency summary
  if (isTesda(s.uid)) {
    const co = grades.filter(g => g.rating === 'CO').length;
    const nyc = grades.filter(g => g.rating === 'NYC').length;
    const pending = grades.filter(g => g.rating === 'pending').length;
    let html = `<div style="text-align:center;margin-bottom:14px;">
      <div style="font-size:28px;font-weight:800;color:var(--g1);">${co}/${grades.length}</div>
      <div style="font-size:11px;color:var(--muted);">Units Competent</div>
    </div>`;
    html += grades.slice(0, 4).map(g => {
      const rColor = g.rating === 'CO' ? '#2e7d32' : g.rating === 'NYC' ? '#c62828' : '#888';
      const rLabel = g.rating === 'CO' ? 'CO' : g.rating === 'NYC' ? 'NYC' : 'Pending';
      return `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid rgba(0,0,0,.07);font-size:12px;">
        <span style="max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${g.unit}</span>
        <span style="font-weight:700;color:${rColor};">${rLabel}</span>
      </div>`;
    }).join('');
    if (grades.length > 4) html += `<div style="font-size:11px;color:var(--muted);text-align:center;margin-top:8px;cursor:pointer;" onclick="switchView('myacad')">+${grades.length - 4} more — View all →</div>`;
    document.getElementById('dashLeftContent').innerHTML = html;
    return;
  }

  // College/SHS: 4-period average
  const passed = grades.filter(g => calcRemarks(g) === 'pass');
  const avg = passed.length
    ? Math.round(passed.reduce((sum, g) => sum + calcAvg(g), 0) / passed.length)
    : 0;

  let html = `<div style="text-align:center;margin-bottom:14px;">
    <div style="font-size:34px;font-weight:800;color:var(--g1);">${avg}<span style="font-size:16px;font-weight:400;color:var(--muted);">/100</span></div>
    <div style="font-size:11px;color:var(--muted);">General Average</div>
  </div>`;

  html += grades.slice(0, 4).map(g => {
    const score = calcAvg(g) || 0;
    return `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid rgba(0,0,0,.07);font-size:12px;">
      <span style="max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${g.subject}</span>
      <span style="font-weight:700;color:${gradeColor(score)};">${score}</span>
    </div>`;
  }).join('');

  if (grades.length > 4) {
    html += `<div style="font-size:11px;color:var(--muted);text-align:center;margin-top:8px;cursor:pointer;" onclick="switchView('myacad')">+${grades.length - 4} more subjects — View all →</div>`;
  }

  document.getElementById('dashLeftContent').innerHTML = html;
}

function renderMyAcademics(s) {
  renderGradesTable(s);
  renderAttendance(s);
  renderTasks(s);
}

function renderGradesTable(s) {
  const grades = getGrades(s.uid);
  const el = document.getElementById('acad-grades-table');
  if (!el) return;
  if (!grades.length) { el.innerHTML = '<p class="no-items">No grade records available.</p>'; return; }

  // ── TESDA: Competency-Based Assessment table ──
  if (isTesda(s.uid)) {
    const co = grades.filter(g => g.rating === 'CO').length;
    const nyc = grades.filter(g => g.rating === 'NYC').length;
    const pending = grades.filter(g => g.rating === 'pending').length;
    el.innerHTML = `
      <div class="gpa-banner">
        <div><div class="gpa-val" style="color:#2e7d32;">${co}</div><div class="gpa-lbl">Competent (CO)</div></div>
        <div style="opacity:.4;font-size:28px;">|</div>
        <div><div style="font-size:20px;font-weight:800;color:#c62828;">${nyc}</div><div class="gpa-lbl">Not Yet Competent</div></div>
        <div style="opacity:.4;font-size:28px;">|</div>
        <div><div style="font-size:20px;font-weight:800;color:#888;">${pending}</div><div class="gpa-lbl">Pending Assessment</div></div>
      </div>
      <div style="background:rgba(156,39,176,.08);border-left:4px solid #9c27b0;padding:10px 14px;border-radius:8px;margin-bottom:14px;font-size:12px;color:#555;">
        <strong>TESDA Competency-Based Assessment</strong> — Trainees are rated <strong style="color:#2e7d32;">Competent (CO)</strong> or <strong style="color:#c62828;">Not Yet Competent (NYC)</strong> per unit. No numerical grades are given.
      </div>
      <div style="overflow-x:auto;">
        <table class="grade-table">
          <thead><tr>
            <th>Unit of Competency</th>
            <th>Performance Criteria</th>
            <th>Rating</th>
            <th>Date Assessed</th>
          </tr></thead>
          <tbody>
            ${grades.map(g => {
              const rStyle = g.rating === 'CO'
                ? 'background:rgba(76,175,80,.2);color:#2e7d32;'
                : g.rating === 'NYC'
                ? 'background:rgba(229,57,53,.2);color:#c62828;'
                : 'background:rgba(150,150,150,.15);color:#777;';
              const rLabel = g.rating === 'CO' ? '✔ Competent' : g.rating === 'NYC' ? '✘ Not Yet Competent' : '⏳ Pending';
              const date = g.dateAssessed
                ? new Date(g.dateAssessed+'T00:00:00').toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'})
                : '—';
              return `<tr>
                <td style="font-weight:600;">${g.unit}</td>
                <td style="font-size:11px;color:var(--muted);">${g.criteria}</td>
                <td><span style="padding:4px 11px;border-radius:20px;font-size:11px;font-weight:700;${rStyle}">${rLabel}</span></td>
                <td style="font-size:11px;color:var(--muted);">${date}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;
    return;
  }

  // ── College / SHS: 4-period grading ──
  const passed = grades.filter(g => calcRemarks(g) === 'pass');
  const avg = passed.length
    ? Math.round(passed.reduce((sum, g) => sum + calcAvg(g), 0) / passed.length)
    : 0;

  el.innerHTML = `
    <div class="gpa-banner">
      <div><div class="gpa-val">${avg}</div><div class="gpa-lbl">General Average</div></div>
      <div style="opacity:.4;font-size:28px;">|</div>
      <div><div style="font-size:20px;font-weight:800;">${grades.filter(g => calcRemarks(g) === 'pass').length}</div><div class="gpa-lbl">Subjects Passed</div></div>
      <div style="opacity:.4;font-size:28px;">|</div>
      <div><div style="font-size:20px;font-weight:800;color:#c62828;">${grades.filter(g => calcRemarks(g) === 'fail').length}</div><div class="gpa-lbl">Subjects Failed</div></div>
      <div style="opacity:.4;font-size:28px;">|</div>
      <div><div style="font-size:20px;font-weight:800;color:#e65100;">${grades.filter(g => calcRemarks(g) === 'inc').length}</div><div class="gpa-lbl">Incomplete</div></div>
    </div>
    <div style="overflow-x:auto;">
      <table class="grade-table">
        <thead><tr>
          <th>Subject</th><th>Prelim</th><th>Midterm</th><th>Pre-Finals</th><th>Finals</th><th>Average</th><th>Remarks</th>
        </tr></thead>
        <tbody>
          ${grades.map(g => {
    const avg2 = calcAvg(g);
    const rem = calcRemarks(g);
    const pillClass = rem === 'pass' ? 'gp-pass' : rem === 'fail' ? 'gp-fail' : 'gp-inc';
    const pillText = rem === 'pass' ? 'PASSED' : rem === 'fail' ? 'FAILED' : 'INC';
    const cell = (v) => v !== null && v !== undefined
      ? `<td style="font-weight:700;color:${gradeColor(v)};">${v}</td>`
      : `<td style="color:#aaa;">—</td>`;
    return `<tr>
              <td>${g.subject}</td>
              ${cell(g.prelim)}${cell(g.midterm)}${cell(g.prefinals)}${cell(g.finals)}
              <td style="font-weight:800;color:${gradeColor(avg2)};">${avg2 !== null ? avg2 : '—'}</td>
              <td><span class="grade-pill ${pillClass}">${pillText}</span></td>
            </tr>`;
  }).join('')}
        </tbody>
      </table>
    </div>`;
}

function renderAttendance(s) {
  const attend = getAttendance(s.uid);
  const present = attend.filter(a => a.status === 'present').length;
  const absent = attend.filter(a => a.status === 'absent').length;
  const late = attend.filter(a => a.status === 'late').length;
  const total = attend.length || 1;
  const pct = Math.round((present / total) * 100);

  const el = id => document.getElementById(id);
  if (el('atndPresent')) el('atndPresent').textContent = present;
  if (el('atndAbsent')) el('atndAbsent').textContent = absent;
  if (el('atndLate')) el('atndLate').textContent = late;
  if (el('atndBar')) el('atndBar').style.width = pct + '%';
  if (el('atndPct')) el('atndPct').textContent = `Attendance rate: ${pct}% (${present} of ${total} school days)`;

  const log = el('atndLog');
  if (log) {
    log.innerHTML = [...attend].reverse().map(a => {
      const d = new Date(a.date + 'T00:00:00').toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
      const bc = a.status === 'present' ? 'ab-p' : a.status === 'absent' ? 'ab-a' : 'ab-l';
      const label = a.status.charAt(0).toUpperCase() + a.status.slice(1);
      return `<div class="atnd-entry"><span>${d}</span><span class="atnd-badge ${bc}">${label}</span></div>`;
    }).join('');
  }
}

function renderTasks(s) {
  const tasks = getTasks(s.uid);
  const pending = tasks.filter(t => !t.submitted);
  const el = document.getElementById('pendingCount');
  if (el) el.textContent = pending.length;

  const list = document.getElementById('taskList');
  if (!list) return;

  const now = new Date();
  if (!tasks.length) { list.innerHTML = '<p class="no-items">No tasks recorded.</p>'; return; }

  const typeIco = { activity: '📄', project: '🗂️', quiz: '✏️', exam: '📋' };

  list.innerHTML = tasks.map(t => {
    if (t.submitted) return '';
    const due = new Date(t.due + 'T00:00:00');
    const diff = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
    let dueClass = '', dueLabel = '';
    if (diff < 0) { dueClass = 'late'; dueLabel = `Overdue by ${Math.abs(diff)} day(s)`; }
    else if (diff <= 3) { dueClass = 'soon'; dueLabel = `Due in ${diff} day(s)`; }
    else { dueLabel = `Due: ${due.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}`; }

    const itemClass = diff < 0 ? 'overdue' : diff <= 3 ? 'upcoming' : '';

    return `<div class="task-item ${itemClass}">
      <div class="task-ico">${typeIco[t.type] || '📄'}</div>
      <div class="task-info">
        <div class="task-name">${t.title}</div>
        <div class="task-sub">${t.subject} • ${t.type.charAt(0).toUpperCase() + t.type.slice(1)}</div>
        <div class="task-due ${dueClass}">${dueLabel}</div>
      </div>
    </div>`;
  }).join('') || '<p class="no-items">All tasks submitted! 🎉</p>';
}

let slFilter = 'all';

function setSLFilter(val) {
  slFilter = val;
  document.querySelectorAll('.fdrop').forEach(d => d.classList.remove('open'));
  renderStudentList();
  toast('Showing: ' + (val === 'all' ? 'all programs' : val.toUpperCase()));
}

function renderStudentList() {
  const q = (document.getElementById('slSearch')?.value || '').toLowerCase();
  const students = getUsers().filter(u => {
    if (u.role !== 'student') return false;
    const mq = u.name.toLowerCase().includes(q) || u.uid.toLowerCase().includes(q);
    const mp = slFilter === 'all' || u.programType === slFilter;
    return mq && mp;
  });

  const progLabel = { shs: 'Senior High School', college: 'College', tesda: 'TESDA' };
  const progBadge = { shs: 'deped', college: 'ched', tesda: 'tesda' };

  const tbody = document.getElementById('slTbody');
  if (!tbody) return;

  tbody.innerHTML = students.length ? students.map(u => {
    const pLabel = progLabel[u.programType] || u.programType || '—';
    const pBadge = progBadge[u.programType] || 'ched';
    const curUser = LS.getS(K.s);
    const canViewGrades = curUser && ['faculty','admin','registrar'].includes(curUser.role);
    return `<tr>
      <td><div class="ucell">
        <div class="u-av" style="background:var(--g1);">${u.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}</div>
        ${u.name}
      </div></td>
      <td style="font-size:11px;color:var(--muted);">${u.uid}</td>
      <td><span class="pbadge ${pBadge}" style="margin:0;">${pLabel}</span></td>
      <td style="font-size:12px;">${u.strand || '—'}</td>
      <td style="font-size:12px;">${u.yearLevel || '—'}</td>
      <td><span class="rb ${u.status}">${u.status.charAt(0).toUpperCase() + u.status.slice(1)}</span></td>
      <td>${canViewGrades ? `<button class="ab" style="width:auto;padding:0 10px;border-radius:12px;font-size:11px;" onclick="viewStudentGrades('${u.uid}','${u.name.replace(/'/g,"\'")}')">📊 Grades</button>` : ''}</td>
    </tr>`;
  }).join('')
    : '<tr><td colspan="6" style="text-align:center;padding:22px;color:var(--muted);font-size:13px;">No students found</td></tr>';
}

function viewStudentGrades(uid, name) {
  const grades = getGrades(uid);
  const users = getUsers();
  const student = users.find(u => u.uid === uid);
  const program = student ? (student.strand || '—') + ' | ' + (student.yearLevel || '—') : '';

  let html = `<div style="margin-bottom:14px;">
    <div style="font-size:16px;font-weight:800;color:var(--g1);">${name}</div>
    <div style="font-size:12px;color:var(--muted);">${program}</div>
  </div>`;

  if (!grades.length) {
    html += '<p class="no-items">No grade records found for this student.</p>';
  } else {
    // avg calculated per type below
    if (isTesda(uid)) {
      // TESDA CO/NYC table
      const co = grades.filter(g=>g.rating==='CO').length;
      const nyc = grades.filter(g=>g.rating==='NYC').length;
      const pend = grades.filter(g=>g.rating==='pending').length;
      html += `<div style="display:flex;gap:16px;margin-bottom:14px;padding:12px;background:var(--g5);border-radius:12px;text-align:center;">
        <div><div style="font-size:20px;font-weight:800;color:#2e7d32;">${co}</div><div style="font-size:10px;color:var(--muted);">Competent</div></div>
        <div style="opacity:.3">|</div>
        <div><div style="font-size:18px;font-weight:800;color:#c62828;">${nyc}</div><div style="font-size:10px;color:var(--muted);">Not Yet Competent</div></div>
        <div style="opacity:.3">|</div>
        <div><div style="font-size:18px;font-weight:800;color:#888;">${pend}</div><div style="font-size:10px;color:var(--muted);">Pending</div></div>
      </div>`;
      html += `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:12px;">
        <thead><tr style="background:var(--g1);color:#fff;">
          <th style="padding:9px 11px;text-align:left;">Unit of Competency</th>
          <th style="padding:9px 11px;">Rating</th>
          <th style="padding:9px 11px;">Date Assessed</th>
        </tr></thead>
        <tbody>
        ${grades.map(g => {
          const rStyle = g.rating==='CO' ? 'background:rgba(76,175,80,.2);color:#2e7d32;' : g.rating==='NYC' ? 'background:rgba(229,57,53,.2);color:#c62828;' : 'background:rgba(150,150,150,.15);color:#777;';
          const rLabel = g.rating==='CO' ? '✔ CO' : g.rating==='NYC' ? '✘ NYC' : '⏳ Pending';
          const date = g.dateAssessed ? new Date(g.dateAssessed+'T00:00:00').toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'}) : '—';
          return `<tr style="border-bottom:1px solid rgba(0,0,0,.06);">
            <td style="padding:9px 11px;font-weight:600;">${g.unit}</td>
            <td style="padding:9px 11px;text-align:center;"><span style="padding:3px 10px;border-radius:20px;font-size:10px;font-weight:700;${rStyle}">${rLabel}</span></td>
            <td style="padding:9px 11px;text-align:center;color:var(--muted);">${date}</td>
          </tr>`;
        }).join('')}
        </tbody></table></div>`;
    } else {
      // College/SHS 4-period table
      const passedG = grades.filter(g=>calcRemarks(g)==='pass');
      const avg = passedG.length ? Math.round(passedG.reduce((s,g)=>s+calcAvg(g),0)/passedG.length) : 0;
      html += `<div style="display:flex;gap:16px;margin-bottom:14px;padding:12px;background:var(--g5);border-radius:12px;text-align:center;">
        <div><div style="font-size:22px;font-weight:800;color:var(--g1);">${avg}</div><div style="font-size:10px;color:var(--muted);">General Avg</div></div>
        <div style="opacity:.3">|</div>
        <div><div style="font-size:18px;font-weight:800;">${grades.filter(g=>calcRemarks(g)==='pass').length}</div><div style="font-size:10px;color:var(--muted);">Passed</div></div>
        <div style="opacity:.3">|</div>
        <div><div style="font-size:18px;font-weight:800;color:#c62828;">${grades.filter(g=>calcRemarks(g)==='fail').length}</div><div style="font-size:10px;color:var(--muted);">Failed</div></div>
        <div style="opacity:.3">|</div>
        <div><div style="font-size:18px;font-weight:800;color:#e65100;">${grades.filter(g=>calcRemarks(g)==='inc').length}</div><div style="font-size:10px;color:var(--muted);">INC</div></div>
      </div>`;
      html += `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:12px;">
        <thead><tr style="background:var(--g1);color:#fff;">
          <th style="padding:9px 11px;text-align:left;">Subject</th>
          <th style="padding:9px 11px;">Prelim</th>
          <th style="padding:9px 11px;">Midterm</th>
          <th style="padding:9px 11px;">Pre-Finals</th>
          <th style="padding:9px 11px;">Finals</th>
          <th style="padding:9px 11px;">Avg</th>
          <th style="padding:9px 11px;">Remarks</th>
        </tr></thead>
        <tbody>
        ${grades.map(g => {
          const avg2 = calcAvg(g);
          const rem = calcRemarks(g);
          const pillStyle = rem==='pass' ? 'background:rgba(76,175,80,.2);color:#2e7d32;' : rem==='fail' ? 'background:rgba(229,57,53,.2);color:#c62828;' : 'background:rgba(255,152,0,.2);color:#e65100;';
          const cell = v => v!==null&&v!==undefined ? `<td style="padding:9px 11px;text-align:center;font-weight:700;color:${gradeColor(v)};">${v}</td>` : `<td style="padding:9px 11px;text-align:center;color:#aaa;">—</td>`;
          return `<tr style="border-bottom:1px solid rgba(0,0,0,.06);">
            <td style="padding:9px 11px;">${g.subject}</td>
            ${cell(g.prelim)}${cell(g.midterm)}${cell(g.prefinals)}${cell(g.finals)}
            <td style="padding:9px 11px;text-align:center;font-weight:800;color:${gradeColor(avg2)};">${avg2!==null?avg2:'—'}</td>
            <td style="padding:9px 11px;text-align:center;"><span style="padding:3px 10px;border-radius:20px;font-size:10px;font-weight:700;${pillStyle}">${rem.toUpperCase()}</span></td>
          </tr>`;
        }).join('')}
        </tbody></table></div>`;
    }
  }

  // Show in a modal (reuse ntDetailModal)
  document.getElementById('nd-ico').textContent = '📊';
  document.getElementById('nd-title').textContent = name + ' — Grade Report';
  document.getElementById('nd-by').textContent = student ? (student.strand || '') + ' | ' + (student.yearLevel || '') : '';
  document.getElementById('nd-body').innerHTML = '';
  // Repurpose nd-body as HTML container
  const bodyEl = document.getElementById('nd-body');
  bodyEl.innerHTML = html;
  openModal('ntDetailModal');
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
let calY = new Date().getFullYear(), calM = new Date().getMonth();

function renderCalendar() {
  const lbl = document.getElementById('calLabel');
  const grid = document.getElementById('calGrid');
  if (!lbl || !grid) return;
  lbl.textContent = MONTHS[calM] + ' ' + calY;
  const events = getEvents();
  const evDates = new Set(events.map(ev => ev.date));
  const today = new Date();
  const firstDay = new Date(calY, calM, 1).getDay();
  const daysInM = new Date(calY, calM + 1, 0).getDate();
  const prevDays = new Date(calY, calM, 0).getDate();
  let html = WDAYS.map(d => `<div class="cdh">${d}</div>`).join('');
  for (let i = firstDay - 1; i >= 0; i--)
    html += `<div class="cd other-m">${prevDays - i}</div>`;
  for (let d = 1; d <= daysInM; d++) {
    const ds = calY + '-' + String(calM + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    const isT = d === today.getDate() && calM === today.getMonth() && calY === today.getFullYear();
    const hasE = evDates.has(ds);
    html += `<div class="cd${isT ? ' today' : ''}${hasE ? ' has-ev' : ''}" onclick="dayClick(${d},'${ds}')" title="${hasE ? events.filter(ev => ev.date === ds).map(ev => ev.title).join(', ') : ''}">${d}</div>`;
  }
  const total = firstDay + daysInM;
  const rem = (7 - total % 7) % 7;
  for (let i = 1; i <= rem; i++) html += `<div class="cd other-m">${i}</div>`;
  grid.innerHTML = html;
}

function dayClick(d, ds) {
  document.querySelectorAll('.cd').forEach(c => c.classList.remove('selected-day'));
  event.currentTarget.classList.add('selected-day');
  const evs = getEvents().filter(ev => ev.date === ds);
  if (evs.length) {
    toast('📅 ' + evs.map(ev => ev.title).join(' • '));
  } else {
    document.getElementById('ev-d').value = ds;
    openModal('addEvModal');
  }
}

document.getElementById('calPrev').addEventListener('click', () => {
  calM--; if (calM < 0) { calM = 11; calY--; } renderCalendar();
});
document.getElementById('calNext').addEventListener('click', () => {
  calM++; if (calM > 11) { calM = 0; calY++; } renderCalendar();
});

function renderEvents() {
  const list = document.getElementById('evList');
  if (!list) return;
  const now = new Date();
  const evs = getEvents()
    .filter(ev => new Date(ev.date + 'T00:00:00') >= new Date(now.getFullYear(), now.getMonth(), now.getDate()))
    .sort((a, b) => a.date > b.date ? 1 : -1);
  if (!evs.length) { list.innerHTML = '<p class="no-items">No upcoming events. Click + to add one.</p>'; return; }
  list.innerHTML = evs.map(ev => {
    const dt = new Date(ev.date + 'T00:00:00');
    const lbl = dt.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
    return `<div class="ev-item" style="border-left-color:${ev.color}">
      <div class="ev-date">${lbl} • ${ev.time}</div>
      <div class="ev-name">${ev.title}</div>
      <div class="ev-cat">${ev.cat}</div>
      <button class="ev-del" onclick="deleteEvent(${ev.id},event)">✕</button>
    </div>`;
  }).join('');
}

function saveEvent() {
  const t = document.getElementById('ev-t').value.trim();
  const d = document.getElementById('ev-d').value;
  const tm = document.getElementById('ev-tm').value;
  const g = document.getElementById('ev-g').value.trim();
  const c = document.getElementById('ev-c').value;
  if (!t || !d) { toast('⚠️ Title and date are required'); return; }
  const evs = getEvents();
  evs.push({ id: Date.now(), title: t, date: d, time: tm, cat: g || 'All', color: c });
  saveEvents(evs);
  addLog('📅', 'ico-add', 'Event added: ' + t, 'Date: ' + d);
  closeModal('addEvModal');
  ['ev-t', 'ev-g'].forEach(id => document.getElementById(id).value = '');
  renderEvents(); renderCalendar();
  toast('✅ Event added!');
}

function deleteEvent(id, e) {
  e.stopPropagation();
  const evs = getEvents();
  const ev = evs.find(x => x.id === id);
  const updated = evs.filter(x => x.id !== id);
  saveEvents(updated);
  if (ev) addLog('🗑️', 'ico-del', 'Event deleted: ' + ev.title, '');
  renderEvents(); renderCalendar();
  toast('🗑️ Event removed');
}

function renderNotices() {
  const list = document.getElementById('nList');
  if (!list) return;
  const notices = getNotices();
  if (!notices.length) { list.innerHTML = '<p class="no-items">No notices yet.</p>'; return; }
  list.innerHTML = notices.map(n => `
    <div class="nitem" onclick="viewNotice(${n.id})">
      <div class="ntico">${n.icon}</div>
      <div class="ninfo"><h4>${n.title}</h4><p>By ${n.by}</p></div>
      <button class="ndel" onclick="deleteNotice(event,${n.id})">✕</button>
    </div>`).join('');
}

function saveNotice() {
  const t = document.getElementById('nt-t').value.trim();
  const b = document.getElementById('nt-b').value.trim();
  const i = document.getElementById('nt-i').value;
  const bd = document.getElementById('nt-bd').value.trim();
  if (!t || !b || !bd) { toast('⚠️ Please fill in all fields'); return; }
  const n = getNotices();
  n.unshift({ id: Date.now(), icon: i, title: t, by: b, body: bd });
  saveNotices(n);
  addLog('📢', 'ico-add', 'Notice posted: ' + t, 'By: ' + b);
  closeModal('addNtModal');
  ['nt-t', 'nt-b', 'nt-bd'].forEach(id => document.getElementById(id).value = '');
  renderNotices();
  toast('✅ Notice posted!');
}

function viewNotice(id) {
  const n = getNotices().find(x => x.id === id);
  if (!n) return;
  document.getElementById('nd-ico').textContent = n.icon;
  document.getElementById('nd-title').textContent = n.title;
  document.getElementById('nd-by').textContent = 'Posted by ' + n.by;
  document.getElementById('nd-body').textContent = n.body;
  openModal('ntDetailModal');
}

function deleteNotice(e, id) {
  e.stopPropagation();
  const n = getNotices();
  const item = n.find(x => x.id === id);
  saveNotices(n.filter(x => x.id !== id));
  if (item) addLog('🗑️', 'ico-del', 'Notice deleted: ' + item.title, '');
  renderNotices();
  toast('🗑️ Notice removed');
}

let currentPg = 1, filterRole = 'all', filterStatus = 'all';

function renderTable() {
  const q = (document.getElementById('uSearch')?.value || '').toLowerCase();
  const rpp = parseInt(document.getElementById('rpp')?.value) || 10;
  let users = getUsers().filter(u => {
    const mq = u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.uid.toLowerCase().includes(q);
    const mr = filterRole === 'all' || u.role === filterRole;
    const ms = filterStatus === 'all' || u.status === filterStatus;
    return mq && mr && ms;
  });
  const total = users.length;
  const totalPgs = Math.max(1, Math.ceil(total / rpp));
  if (currentPg > totalPgs) currentPg = 1;
  const paged = users.slice((currentPg - 1) * rpp, currentPg * rpp);
  const roleColor = { admin: '#1976d2', registrar: '#7b1fa2', faculty: '#e65100', student: 'var(--g1)' };
  const tbody = document.getElementById('uTbody');
  if (!tbody) return;
  tbody.innerHTML = paged.length ? paged.map(u => `
    <tr>
      <td><input type="checkbox" class="rchk" data-uid="${u.uid}"></td>
      <td><div class="ucell">
        <div class="u-av" style="background:${roleColor[u.role] || 'var(--g1)'};">${u.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}</div>
        ${u.name}
      </div></td>
      <td style="font-size:11px;color:var(--muted);">${u.uid}</td>
      <td style="font-size:11px;color:var(--muted);">${u.email}</td>
      <td><span class="rb ${u.role}">${u.role.charAt(0).toUpperCase() + u.role.slice(1)}</span></td>
      <td><span class="rb ${u.status}">${u.status.charAt(0).toUpperCase() + u.status.slice(1)}</span></td>
      <td style="font-size:11px;color:var(--muted);">${u.lastActive || '—'}</td>
      <td><div class="acts">
        <button class="ab" onclick="openEditUser('${u.uid}')" title="Edit">✎</button>
        <button class="ab" onclick="openDelUser('${u.uid}','${u.name.replace(/'/g, "\\'")}')" title="Delete">🗑</button>
      </div></td>
    </tr>`).join('')
    : '<tr><td colspan="8" style="text-align:center;padding:22px;color:var(--muted);font-size:13px;">No users found</td></tr>';
  document.getElementById('rowInfo').textContent = `of ${total} user${total !== 1 ? 's' : ''}`;
  const pg = document.getElementById('pagDiv');
  if (!pg) return;
  let html = `<button class="pb" onclick="goPage(1)" ${currentPg === 1 ? 'disabled' : ''}>«</button>
    <button class="pb" onclick="goPage(${currentPg - 1})" ${currentPg === 1 ? 'disabled' : ''}>‹</button>`;
  let last = -1;
  for (let i = 1; i <= totalPgs; i++) {
    if (i === 1 || i === totalPgs || Math.abs(i - currentPg) <= 1) {
      if (last !== -1 && i - last > 1) html += `<button class="pb" disabled>…</button>`;
      html += `<button class="pb ${i === currentPg ? 'on' : ''}" onclick="goPage(${i})">${i}</button>`;
      last = i;
    }
  }
  html += `<button class="pb" onclick="goPage(${currentPg + 1})" ${currentPg === totalPgs ? 'disabled' : ''}>›</button>
    <button class="pb" onclick="goPage(${totalPgs})" ${currentPg === totalPgs ? 'disabled' : ''}>»</button>`;
  pg.innerHTML = html;
}

function goPage(p) { currentPg = p; renderTable(); }

document.getElementById('uSearch')?.addEventListener('input', () => { currentPg = 1; renderTable(); });

function setFilter(type, val) {
  if (type === 'role') filterRole = val; else filterStatus = val;
  currentPg = 1; renderTable();
  document.querySelectorAll('.fdrop').forEach(d => d.classList.remove('open'));
  toast('Showing: ' + val);
}

function toggleAll(cb) {
  document.querySelectorAll('.rchk').forEach(c => c.checked = cb.checked);
}

function exportCSV() {
  const users = getUsers();
  const rows = [['UID', 'Name', 'Email', 'Role', 'Status'], ...users.map(u => [u.uid, u.name, u.email, u.role, u.status])];
  const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
  a.download = 'portalyx_users.csv'; a.click();
  toast('✅ CSV exported!');
  addLog('⬇️', 'ico-add', 'Users exported as CSV', '');
}

function openAddUser() {
  document.getElementById('umTitle').textContent = '👤 Add User';
  document.getElementById('um-uid').value = '';
  ['um-name', 'um-email', 'um-id', 'um-pw'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('um-role').value = 'student';
  document.getElementById('um-status').value = 'active';
  openModal('userModal');
}

function openEditUser(uid) {
  const u = getUsers().find(x => x.uid === uid);
  if (!u) return;
  document.getElementById('umTitle').textContent = '✎ Edit User';
  document.getElementById('um-uid').value = uid;
  document.getElementById('um-name').value = u.name;
  document.getElementById('um-email').value = u.email;
  document.getElementById('um-id').value = u.uid;
  document.getElementById('um-role').value = u.role;
  document.getElementById('um-status').value = u.status;
  document.getElementById('um-pw').value = '';
  openModal('userModal');
}

function saveUser() {
  const uid = document.getElementById('um-uid').value;
  const name = document.getElementById('um-name').value.trim();
  const email = document.getElementById('um-email').value.trim();
  const id = document.getElementById('um-id').value.trim();
  const role = document.getElementById('um-role').value;
  const status = document.getElementById('um-status').value;
  const pw = document.getElementById('um-pw').value;
  if (!name || !email || !id) { toast('⚠️ Name, email and ID are required'); return; }
  const users = getUsers();
  if (uid) {
    const idx = users.findIndex(u => u.uid === uid);
    if (idx === -1) return;
    users[idx] = { ...users[idx], name, email, role, status, lastActive: 'Just now' };
    if (pw) users[idx].password = pw;
    saveUsers(users);
    addLog('✎', 'ico-edit', 'User updated: ' + name, 'Role: ' + role + ', Status: ' + status);
    toast('✅ User updated!');
  } else {
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) { toast('⚠️ Email already exists'); return; }
    if (!pw) { toast('⚠️ Password is required for new users'); return; }
    users.push({ uid: id, name, email, password: pw, role, status, lastActive: 'Just now', gender: 'unknown', programType: 'shs', strand: 'Not set', yearLevel: 'Not set' });
    saveUsers(users);
    addLog('✅', 'ico-add', 'User added: ' + name, 'Role: ' + role);
    toast('✅ User added!');
  }
  closeModal('userModal');
  renderTable(); updateStats(LS.getS(K.s));
}

function openDelUser(uid, name) {
  document.getElementById('delMsg').textContent = 'This will permanently remove ' + name + ' from the system.';
  document.getElementById('delOkBtn').onclick = function () {
    const users = getUsers().filter(u => u.uid !== uid);
    saveUsers(users);
    addLog('🗑️', 'ico-del', 'User deleted: ' + name, 'UID: ' + uid);
    closeModal('delModal');
    renderTable(); updateStats(LS.getS(K.s));
    toast('🗑️ ' + name + ' removed');
  };
  openModal('delModal');
}

function renderLogs() {
  const list = document.getElementById('auditList');
  if (!list) return;
  const logs = getLogs();
  if (!logs.length) { list.innerHTML = '<p class="no-items">No audit logs yet.</p>'; return; }
  list.innerHTML = logs.map(l => `
    <div class="log-item">
      <div class="log-ico ${l.cls}">${l.ico}</div>
      <div class="log-info"><h4>${l.action}</h4><p>${l.detail}</p></div>
      <div class="log-time">${l.time}</div>
    </div>`).join('');
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

document.querySelectorAll('.overlay').forEach(o => {
  o.addEventListener('click', function (e) { if (e.target === this) this.classList.remove('open'); });
});

function toggleDrop(id) {
  const el = document.getElementById(id);
  document.querySelectorAll('.fdrop').forEach(d => { if (d.id !== id) d.classList.remove('open'); });
  el.classList.toggle('open');
}

document.addEventListener('click', e => {
  if (!e.target.closest('.fbtn')) document.querySelectorAll('.fdrop').forEach(d => d.classList.remove('open'));
});

document.getElementById('gSearch').addEventListener('input', function () {
  const q = this.value.trim().toLowerCase();
  if (!q) return;
  const s = LS.getS(K.s);
  const isStudent = s && s.role === 'student';
  if (!isStudent) {
    const users = getUsers().filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    if (users.length) {
      switchView('um');
      document.getElementById('uSearch').value = this.value;
      renderTable();
    }
  }
});

let toastTimer;
function toast(msg) {
  let el = document.querySelector('.toast-el');
  if (!el) { el = document.createElement('div'); el.className = 'toast-el'; document.body.appendChild(el); }
  el.textContent = msg; el.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.opacity = '0'; }, 2400);
}