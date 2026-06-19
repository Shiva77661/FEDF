/* =========================================================
   api.js — shared helpers for all frontend pages
   ========================================================= */

const API_BASE = 'http://localhost:5000';

// ── Auth storage ────────────────────────────────────────────
const getToken  = ()       => localStorage.getItem('lms_token');
const getUser   = ()       => { try { return JSON.parse(localStorage.getItem('lms_user')); } catch { return null; } };
const setAuth   = (t, u)   => { localStorage.setItem('lms_token', t); localStorage.setItem('lms_user', JSON.stringify(u)); };
const clearAuth = ()       => { localStorage.removeItem('lms_token'); localStorage.removeItem('lms_user'); };
const isLoggedIn = ()      => !!getToken();
const isAdmin    = ()      => { const u = getUser(); return !!(u && u.role === 'admin'); };

// ── Route guards (call at top of every protected page) ─────
// Pattern: if (!guardCheck()) { /* script stops here */ throw 0; }
const requireAuth = () => {
  if (!isLoggedIn()) { window.location.replace('login.html'); return false; }
  return true;
};
const requireAdmin = () => {
  if (!isLoggedIn()) { window.location.replace('login.html'); return false; }
  if (!isAdmin())    { window.location.replace('student-dashboard.html'); return false; }
  return true;
};
const requireStudent = () => {
  if (!isLoggedIn()) { window.location.replace('login.html'); return false; }
  if (isAdmin())     { window.location.replace('admin-dashboard.html'); return false; }
  return true;
};
const redirectIfLoggedIn = () => {
  if (isLoggedIn()) {
    window.location.replace(isAdmin() ? 'admin-dashboard.html' : 'student-dashboard.html');
  }
};

// ── HTTP helper ─────────────────────────────────────────────
const http = async (method, endpoint, body = null) => {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  const token = getToken();
  if (token) options.headers['Authorization'] = `Bearer ${token}`;
  if (body)  options.body = JSON.stringify(body);

  let res, data;
  try {
    res  = await fetch(`${API_BASE}${endpoint}`, options);
    data = await res.json();
  } catch (networkErr) {
    throw new Error('Cannot reach server. Is it running?');
  }
  if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
  return data;
};

// ── Toast notifications ──────────────────────────────────────
const showToast = (type, title, message = '', duration = 3500) => {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      ${message ? `<div class="toast-message">${message}</div>` : ''}
    </div>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, duration);
};

// ── Loading overlay ──────────────────────────────────────────
const showLoading = () => {
  const el = document.getElementById('loading-overlay');
  if (el) el.classList.add('active');
};
const hideLoading = () => {
  const el = document.getElementById('loading-overlay');
  if (el) el.classList.remove('active');
};

// ── Date helpers ─────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};
const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr);
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

// ── Sidebar responsive toggle ────────────────────────────────
const initSidebar = () => {
  const toggle  = document.getElementById('menu-toggle');
  const sidebar = document.querySelector('.sidebar');
  let overlay   = document.querySelector('.sidebar-overlay');

  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);
  }

  if (toggle && sidebar) {
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('active');
    });
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });
  }
};

// ── Dark mode ────────────────────────────────────────────────
const initDarkMode = () => {
  const saved = localStorage.getItem('lms_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);

  const btn = document.getElementById('dark-toggle');
  const updateIcon = () => {
    if (btn) btn.innerHTML = document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';
  };
  updateIcon();

  if (btn) {
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('lms_theme', next);
      updateIcon();
    });
  }
};

// ── Logout ───────────────────────────────────────────────────
const logout = () => {
  clearAuth();
  window.location.replace('login.html');
};

// ── Populate sidebar user info ───────────────────────────────
const initUserInfo = () => {
  const user = getUser();
  if (!user) return;
  const nameEl   = document.getElementById('sidebar-user-name');
  const roleEl   = document.getElementById('sidebar-user-role');
  const avatarEl = document.getElementById('sidebar-avatar');
  if (nameEl)   nameEl.textContent   = user.name;
  if (roleEl)   roleEl.textContent   = user.role;
  if (avatarEl) avatarEl.textContent = user.name.charAt(0).toUpperCase();
};

// ── Book cover SVG generator ─────────────────────────────────
// Produces a rich illustrated SVG placeholder per category/color
const COVER_ICONS = {
  'artificial intelligence': ['🤖','💡','🧠'],
  'machine learning':        ['🧠','📈','⚙️'],
  'web development':         ['💻','🌐','🖥️'],
  'data structures':         ['🌳','🔢','📐'],
  'software engineering':    ['🔧','⚙️','🛠️'],
  'programming':             ['💻','🐍','📟'],
  'history':                 ['🏛️','🌍','📜'],
  'science':                 ['🔭','⚛️','🧬'],
  'psychology':              ['🧠','💭','🎭'],
  'science fiction':         ['🚀','🌌','👾'],
  'mathematics':             ['📐','∑','🔢'],
  'education':               ['🎓','📝','✏️'],
  'fiction':                 ['✨','📖','🌟'],
  'fantasy':                 ['🧙','🐉','⚔️'],
  'thriller':                ['🔍','🕵️','🌙'],
  'philosophy':              ['💭','🦉','⚖️'],
  'self-help':               ['💪','🎯','✨'],
  'default':                 ['📚','📖','📝'],
};

function getBookEmoji(category) {
  const key = (category || '').toLowerCase();
  for (const [k, icons] of Object.entries(COVER_ICONS)) {
    if (key.includes(k)) return icons[0];
  }
  return '📚';
}

function buildBookCoverSVG(color, category) {
  const c   = color || '#4F46E5';
  const emoji = getBookEmoji(category);
  // Lighten the color for background
  return `
    <svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" class="cover-art" preserveAspectRatio="none">
      <defs>
        <linearGradient id="bg-${Math.random().toString(36).slice(2)}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c}" stop-opacity="1"/>
          <stop offset="100%" stop-color="${c}" stop-opacity="0.7"/>
        </linearGradient>
      </defs>
      <rect width="200" height="160" fill="${c}"/>
      <!-- Decorative circles -->
      <circle cx="160" cy="20"  r="50" fill="rgba(255,255,255,0.07)"/>
      <circle cx="10"  cy="140" r="40" fill="rgba(255,255,255,0.05)"/>
      <circle cx="190" cy="130" r="30" fill="rgba(255,255,255,0.06)"/>
      <!-- Horizontal lines texture -->
      <line x1="0" y1="40"  x2="200" y2="40"  stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
      <line x1="0" y1="80"  x2="200" y2="80"  stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
      <line x1="0" y1="120" x2="200" y2="120" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
      <!-- Spine -->
      <rect x="0" y="0" width="8" height="160" fill="rgba(0,0,0,0.18)"/>
      <!-- Shine -->
      <rect x="8" y="0" width="3" height="160" fill="rgba(255,255,255,0.12)"/>
    </svg>`;
}

// Returns complete book card HTML with SVG cover
function buildBookCard(book, isAdmin, issuedBookIds = []) {
  const available  = book.availableQuantity > 0;
  const badgeClass = available ? 'avail' : 'unavail';
  const badgeText  = available ? '● Available' : '● Unavailable';
  const safeTitle  = book.title.replace(/'/g, "\\'").replace(/"/g, '&quot;');
  const emoji      = getBookEmoji(book.category);
  const coverSVG   = buildBookCoverSVG(book.coverColor, book.category);
  const alreadyIssued = issuedBookIds.includes(book._id);

  let actions = '';
  if (isAdmin) {
    actions = `
      <div class="book-actions">
        <button class="btn btn-warning btn-sm" onclick="openEditModal('${book._id}')">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          Edit
        </button>
        <button class="btn btn-danger btn-sm" onclick="openDeleteModal('${book._id}','${safeTitle}')">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
        </button>
      </div>`;
  } else {
    if (alreadyIssued) {
      actions = `<div class="book-actions"><button class="btn btn-secondary btn-sm btn-full" disabled>Already Borrowed</button></div>`;
    } else if (available) {
      actions = `<div class="book-actions"><button class="btn btn-primary btn-sm btn-full" onclick="issueBook('${book._id}')">
        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
        Borrow
      </button></div>`;
    } else {
      actions = `<div class="book-actions"><button class="btn btn-secondary btn-sm btn-full" disabled>Unavailable</button></div>`;
    }
  }

  return `
    <div class="book-card">
      <div class="book-cover">
        ${coverSVG}
        <div class="book-cover-inner">
          <div style="font-size:2.2rem;margin-bottom:6px">${emoji}</div>
          <div class="book-cover-title">${book.title}</div>
          <div class="book-cover-author">${book.author}</div>
        </div>
        <span class="book-avail-badge ${badgeClass}">${badgeText}</span>
      </div>
      <div class="book-info">
        <div class="book-title">${book.title}</div>
        <div class="book-author">by ${book.author}</div>
        ${book.description ? `<div class="book-desc">${book.description}</div>` : ''}
        <div class="book-meta">
          <span class="book-category">${book.category}</span>
          <span class="book-qty">📦 ${book.availableQuantity}/${book.totalQuantity}</span>
        </div>
        ${actions}
      </div>
    </div>`;
}

// ── Animated number counter ──────────────────────────────────
function animateCount(el, target, duration = 900) {
  const start = 0;
  const step  = (timestamp) => {
    if (!el._startTime) el._startTime = timestamp;
    const progress = Math.min((timestamp - el._startTime) / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(step);
    else { el.textContent = target; delete el._startTime; }
  };
  requestAnimationFrame(step);
}
