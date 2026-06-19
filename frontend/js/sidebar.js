/* sidebar.js — injects correct sidebar HTML based on role */
function buildAdminSidebar(activePage) {
  const pages = [
    { href:'admin-dashboard.html', icon:'chart', label:'Dashboard' },
    { href:'books.html',           icon:'book',  label:'Manage Books' },
    { href:'users.html',           icon:'users', label:'Students' },
    { href:'issued-books.html',    icon:'list',  label:'Issued Books' },
  ];
  return `
    <div class="sidebar-header">
      <div class="sidebar-logo">📚</div>
      <div>
        <div class="sidebar-title">LibraryMS</div>
        <div class="sidebar-subtitle">Admin Panel</div>
      </div>
    </div>
    <nav class="sidebar-nav">
      <div class="nav-section-title">Main</div>
      ${pages.map(p=>`
        <a href="${p.href}" class="nav-item${activePage===p.href?' active':''}">
          <span class="nav-icon">${navIcon(p.icon)}</span>${p.label}
        </a>`).join('')}
    </nav>
    <div class="sidebar-footer">
      <div class="sidebar-user">
        <div class="user-avatar" id="sidebar-avatar">A</div>
        <div>
          <div class="user-name" id="sidebar-user-name">Admin</div>
          <div class="user-role" id="sidebar-user-role">admin</div>
        </div>
      </div>
      <button class="btn-logout" onclick="logout()">
        ${svgLogout()} Sign Out
      </button>
    </div>`;
}

function buildStudentSidebar(activePage) {
  const pages = [
    { href:'student-dashboard.html', icon:'home',  label:'Dashboard' },
    { href:'books.html',             icon:'book',  label:'Browse Books' },
    { href:'my-books.html',          icon:'list',  label:'My Books' },
  ];
  return `
    <div class="sidebar-header">
      <div class="sidebar-logo">📚</div>
      <div>
        <div class="sidebar-title">LibraryMS</div>
        <div class="sidebar-subtitle">Student Portal</div>
      </div>
    </div>
    <nav class="sidebar-nav">
      <div class="nav-section-title">Menu</div>
      ${pages.map(p=>`
        <a href="${p.href}" class="nav-item${activePage===p.href?' active':''}">
          <span class="nav-icon">${navIcon(p.icon)}</span>${p.label}
        </a>`).join('')}
    </nav>
    <div class="sidebar-footer">
      <div class="sidebar-user">
        <div class="user-avatar" id="sidebar-avatar">S</div>
        <div>
          <div class="user-name" id="sidebar-user-name">Student</div>
          <div class="user-role" id="sidebar-user-role">student</div>
        </div>
      </div>
      <button class="btn-logout" onclick="logout()">
        ${svgLogout()} Sign Out
      </button>
    </div>`;
}

function navIcon(name) {
  const icons = {
    chart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
    book:  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    users: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    list:  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
    home:  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  };
  return icons[name] || '';
}
function svgLogout() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`;
}
