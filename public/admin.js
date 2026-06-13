document.addEventListener('DOMContentLoaded', () => {
  // ----------------------------------------------------
  // 1. STATE & CONSTANTS
  // ----------------------------------------------------
  let volunteers = [];
  const categoryMap = {
    'education': 'Educational Mentorship',
    'food': 'Food Distribution',
    'hygiene': 'Menstrual Hygiene',
    'creative': 'Content Writing & Graphics',
    'outreach': 'On-field Coordination'
  };

  // DOM Containers
  const loginContainer = document.getElementById('login-container');
  const dashboardContainer = document.getElementById('dashboard-container');
  
  // Forms & Inputs
  const loginForm = document.getElementById('login-form');
  const searchInput = document.getElementById('search-input');
  const filterInterest = document.getElementById('filter-interest');
  
  // Buttons
  const logoutBtn = document.getElementById('logout-btn');
  const exportBtn = document.getElementById('export-btn');
  const themeToggle = document.getElementById('theme-toggle');

  // Stats Displays
  const statTotal = document.getElementById('stat-total');
  const statPreference = document.getElementById('stat-preference');
  const statNew = document.getElementById('stat-new');
  
  // Table Body
  const tableBody = document.getElementById('table-body');

  // ----------------------------------------------------
  // 2. INITIALIZATION & AUTH CHECKS
  // ----------------------------------------------------
  checkAuthStatus();
  syncTheme();

  function checkAuthStatus() {
    fetch('/api/admin/status')
      .then(res => res.json())
      .then(data => {
        if (data.authenticated) {
          showDashboard();
        } else {
          showLogin();
        }
      })
      .catch(err => {
        console.error("Auth check failed:", err);
        showLogin();
      });
  }

  function showLogin() {
    loginContainer.style.display = 'flex';
    dashboardContainer.style.display = 'none';
  }

  function showDashboard() {
    loginContainer.style.display = 'none';
    dashboardContainer.style.display = 'block';
    loadVolunteers();
  }

  // ----------------------------------------------------
  // 3. LOGIN & LOGOUT HANDLERS
  // ----------------------------------------------------
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('admin-user').value.trim();
    const password = document.getElementById('admin-pass').value.trim();

    fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
    .then(res => res.json().then(data => ({ status: res.status, data })))
    .then(({ status, data }) => {
      if (status === 200 && data.success) {
        showToast("Authentication successful!", "success");
        loginForm.reset();
        showDashboard();
      } else {
        showToast(data.message || "Invalid credentials.", "info");
      }
    })
    .catch(err => {
      console.error("Login request failed:", err);
      showToast("Server connection error. Try again.", "info");
    });
  });

  logoutBtn.addEventListener('click', () => {
    fetch('/api/admin/logout', { method: 'POST' })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          showToast("Logged out successfully.", "success");
          showLogin();
        }
      })
      .catch(err => console.error("Logout failed:", err));
  });

  // ----------------------------------------------------
  // 4. DATA LOADING & STATS LOGIC
  // ----------------------------------------------------
  function loadVolunteers() {
    fetch('/api/admin/volunteers')
      .then(res => {
        if (res.status === 401) {
          showLogin();
          throw new Error("Unauthorized");
        }
        return res.json();
      })
      .then(data => {
        if (data.success) {
          volunteers = data.volunteers;
          calculateStats();
          renderTable();
        }
      })
      .catch(err => {
        if (err.message !== "Unauthorized") {
          console.error("Failed to load records:", err);
          showToast("Error retrieving records.", "info");
        }
      });
  }

  function calculateStats() {
    // 1. Total Count
    statTotal.textContent = volunteers.length;

    // 2. New Registrations in 24 hours
    const oneDayAgo = Date.now() - (1000 * 60 * 60 * 24);
    const newCount = volunteers.filter(vol => new Date(vol.dateRegistered).getTime() > oneDayAgo).length;
    statNew.textContent = newCount;

    // 3. Top Preferred Category
    if (volunteers.length === 0) {
      statPreference.textContent = "-";
      return;
    }

    const counts = {};
    volunteers.forEach(vol => {
      counts[vol.interest] = (counts[vol.interest] || 0) + 1;
    });

    let topCat = "";
    let maxVal = -1;
    for (const [cat, val] of Object.entries(counts)) {
      if (val > maxVal) {
        maxVal = val;
        topCat = cat;
      }
    }
    statPreference.textContent = categoryMap[topCat] || topCat;
  }

  // ----------------------------------------------------
  // 5. TABLE RENDERING & FILTERS
  // ----------------------------------------------------
  function renderTable() {
    const searchVal = searchInput.value.toLowerCase().trim();
    const interestVal = filterInterest.value;

    // Apply filtering
    const filtered = volunteers.filter(vol => {
      const matchesSearch = vol.name.toLowerCase().includes(searchVal) || 
                            vol.email.toLowerCase().includes(searchVal) || 
                            vol.phone.includes(searchVal);
      const matchesInterest = interestVal === "" || vol.interest === interestVal;
      return matchesSearch && matchesInterest;
    });

    tableBody.innerHTML = "";

    if (filtered.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" style="padding: 3rem 1.5rem; text-align: center; color: var(--text-muted);">
            No volunteer records match the active filters.
          </td>
        </tr>
      `;
      return;
    }

    filtered.forEach(vol => {
      const row = document.createElement('tr');
      row.className = 'admin-table-row';
      row.style.borderBottom = '1px solid var(--border-color)';
      
      // Formatting Date to readable string
      const dateObj = new Date(vol.dateRegistered);
      const formattedDate = dateObj.toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
      }) + ' ' + dateObj.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

      row.innerHTML = `
        <td style="padding: 1.25rem 1.5rem; font-weight: 600; color: var(--text-primary);">${escapeHTML(vol.name)}</td>
        <td style="padding: 1.25rem 1.5rem;">
          <div style="font-size: 0.9rem; color: var(--text-secondary);">${escapeHTML(vol.email)}</div>
          <div style="font-size: 0.825rem; color: var(--text-muted); margin-top: 0.15rem;">${escapeHTML(vol.phone)}</div>
        </td>
        <td style="padding: 1.25rem 1.5rem;">
          <span class="category-badge badge-${vol.interest}">
            ${categoryMap[vol.interest] || vol.interest}
          </span>
        </td>
        <td style="padding: 1.25rem 1.5rem; font-size: 0.85rem; color: var(--text-muted);">${formattedDate}</td>
        <td style="padding: 1.25rem 1.5rem; font-size: 0.9rem; color: var(--text-secondary); max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHTML(vol.message)}">
          ${vol.message ? escapeHTML(vol.message) : '<em style="color: var(--text-muted);">No message left</em>'}
        </td>
        <td style="padding: 1.25rem 1.5rem; text-align: center;">
          <button class="delete-btn btn" data-id="${vol.id}" style="padding: 0.4rem 0.8rem; font-size: 0.8rem; background-color: rgba(239, 68, 68, 0.1); color: #ef4444; border-radius: var(--radius-sm);">
            Delete
          </button>
        </td>
      `;

      // Hook delete trigger
      const deleteBtn = row.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', () => {
        if (confirm(`Are you sure you want to delete the record for ${vol.name}?`)) {
          deleteRecord(vol.id);
        }
      });

      tableBody.appendChild(row);
    });
  }

  function deleteRecord(id) {
    fetch(`/api/admin/volunteers/${id}`, {
      method: 'DELETE'
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        showToast("Record deleted successfully.", "success");
        loadVolunteers();
      } else {
        showToast(data.message || "Failed to delete record.", "info");
      }
    })
    .catch(err => {
      console.error("Delete request failed:", err);
      showToast("Error connecting to server.", "info");
    });
  }

  // Hook filters input listeners
  searchInput.addEventListener('input', renderTable);
  filterInterest.addEventListener('change', renderTable);

  // ----------------------------------------------------
  // 6. CSV REPORT EXPORTER
  // ----------------------------------------------------
  exportBtn.addEventListener('click', () => {
    if (volunteers.length === 0) {
      showToast("No records available to export.", "info");
      return;
    }
    // Browser redirection triggers standard attachment download
    window.location.href = '/api/admin/report';
  });

  // ----------------------------------------------------
  // 7. MULTI-THEME CONFIGURATION
  // ----------------------------------------------------
  function syncTheme() {
    const currentTheme = localStorage.getItem('theme') || 'light';
    if (currentTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }

  themeToggle.addEventListener('click', () => {
    let theme = 'light';
    if (document.documentElement.getAttribute('data-theme') === 'light') {
      theme = 'dark';
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
    localStorage.setItem('theme', theme);
  });

  // ----------------------------------------------------
  // 8. HELPERS & ALERTS
  // ----------------------------------------------------
  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }

  const toastContainer = document.getElementById('toast-container');
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = document.createElement('span');
    icon.className = `toast-icon toast-icon-${type}`;
    icon.innerHTML = type === 'success' ? '✓' : 'ℹ';
    
    const text = document.createElement('span');
    text.textContent = message;

    toast.appendChild(icon);
    toast.appendChild(text);
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(15px)';
      toast.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      setTimeout(() => {
        toast.remove();
      }, 400);
    }, 3500);
  }
});
