// js/sidebar.js
function renderSidebar(activePage) {
  const links = [
    { href: 'dashboard.html',   icon: '📊', label: 'Dashboard'   },
    { href: 'students.html',    icon: '👤', label: 'Students'     },
    { href: 'instructors.html', icon: '🎓', label: 'Instructors'  },
    { href: 'courses.html',     icon: '📚', label: 'Courses'      },
    { href: 'enrollments.html', icon: '📋', label: 'Enrollments'  },
  ];

  const navLinks = links.map(l => `
    <a href="${l.href}" ${activePage === l.href ? 'class="active"' : ''}>
      <span class="nav-icon">${l.icon}</span>
      ${l.label}
    </a>
  `).join('');

  return `
    <div class="sidebar-brand">
      <div class="brand-logo">
        <div class="brand-icon">🎓</div>
        <div class="brand-text">
          <strong>LCMS</strong>
          <span>Course Management</span>
        </div>
      </div>
    </div>
    <div class="sidebar-section-label">Main Menu</div>
    <nav>${navLinks}</nav>
    <div class="sidebar-footer">
      <a href="#" onclick="logout()">
        <span class="nav-icon">🚪</span>
        Logout
      </a>
    </div>
  `;
}