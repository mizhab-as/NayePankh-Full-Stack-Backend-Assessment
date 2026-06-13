const express = require('express');
const session = require('express-session');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'database.json');

// ----------------------------------------------------
// DATABASE INITIALIZATION & LOGIC
// ----------------------------------------------------
// Ensure database file exists with initial structure
function initDatabase() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      volunteers: [],
      admin: {
        username: "admin",
        password: "admin123" // Default credentials for task assessment
      }
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf8');
    console.log("Database initialized successfully.");
  }
}

// Read database contents
function readDatabase() {
  try {
    const rawData = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(rawData);
  } catch (error) {
    console.error("Error reading database:", error);
    return { volunteers: [], admin: { username: "admin", password: "admin123" } };
  }
}

// Write database contents
function writeDatabase(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error("Error writing database:", error);
    return false;
  }
}

// Initialize on server start
initDatabase();

// ----------------------------------------------------
// MIDDLEWARE CONFIGURATIONS
// ----------------------------------------------------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup Session administration
app.use(session({
  secret: 'nayepankh-volunteer-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 2, // 2 hours
    secure: false // Set to true in production over HTTPS
  }
}));

// Serve static frontend assets
app.use(express.static(path.join(__dirname, 'public')));

// Authorization middleware for admin-only APIs
function requireAdmin(req, res, next) {
  if (req.session && req.session.isAdmin) {
    next();
  } else {
    res.status(401).json({ success: false, message: "Unauthorized access. Please log in." });
  }
}

// ----------------------------------------------------
// PUBLIC API ENDPOINTS
// ----------------------------------------------------

// 1. Submit volunteer registration
app.post('/api/register', (req, res) => {
  const { name, email, phone, interest, message } = req.body;

  // Validate required parameters
  if (!name || !email || !phone || !interest) {
    return res.status(400).json({ success: false, message: "Missing required fields." });
  }

  const db = readDatabase();
  
  // Create a new record
  const newVolunteer = {
    id: 'vol_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    interest: interest,
    message: message ? message.trim() : "",
    dateRegistered: new Date().toISOString()
  };

  db.volunteers.push(newVolunteer);
  
  if (writeDatabase(db)) {
    res.status(201).json({ success: true, message: "Registration completed successfully!" });
  } else {
    res.status(500).json({ success: false, message: "Server error saving database registration." });
  }
});

// ----------------------------------------------------
// ADMIN AUTHENTICATION API ENDPOINTS
// ----------------------------------------------------

// 2. Admin Login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  const db = readDatabase();

  if (username === db.admin.username && password === db.admin.password) {
    req.session.isAdmin = true;
    res.json({ success: true, message: "Authenticated successfully." });
  } else {
    res.status(401).json({ success: false, message: "Invalid username or password." });
  }
});

// 3. Admin Logout
app.post('/api/admin/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Could not log out." });
    }
    res.json({ success: true, message: "Logged out successfully." });
  });
});

// 4. Check Authentication Status
app.get('/api/admin/status', (req, res) => {
  if (req.session && req.session.isAdmin) {
    res.json({ success: true, authenticated: true });
  } else {
    res.json({ success: true, authenticated: false });
  }
});

// ----------------------------------------------------
// PROTECTED ADMINISTRATIVE API ENDPOINTS
// ----------------------------------------------------

// 5. Get list of all volunteers
app.get('/api/admin/volunteers', requireAdmin, (req, res) => {
  const db = readDatabase();
  // Return list sorted by date (newest first)
  const list = [...db.volunteers].sort((a, b) => new Date(b.dateRegistered) - new Date(a.dateRegistered));
  res.json({ success: true, volunteers: list });
});

// 6. Delete a volunteer record
app.delete('/api/admin/volunteers/:id', requireAdmin, (req, res) => {
  const id = req.params.id;
  const db = readDatabase();
  
  const initialLength = db.volunteers.length;
  db.volunteers = db.volunteers.filter(vol => vol.id !== id);

  if (db.volunteers.length === initialLength) {
    return res.status(404).json({ success: false, message: "Volunteer record not found." });
  }

  if (writeDatabase(db)) {
    res.json({ success: true, message: "Volunteer record deleted." });
  } else {
    res.status(500).json({ success: false, message: "Server error deleting record." });
  }
});

// 7. Export CSV Report of Volunteers
app.get('/api/admin/report', requireAdmin, (req, res) => {
  const db = readDatabase();
  
  // Format CSV headers and lines
  const csvHeaders = ['ID', 'Full Name', 'Email', 'Phone', 'Area of Interest', 'Message/Statement', 'Date Registered'];
  
  const csvRows = db.volunteers.map(vol => {
    // Escape double quotes and commas in strings
    const escapeCsv = (str) => {
      if (str === null || str === undefined) return '';
      const stringified = String(str).replace(/"/g, '""');
      return `"${stringified}"`;
    };

    return [
      vol.id,
      escapeCsv(vol.name),
      escapeCsv(vol.email),
      escapeCsv(vol.phone),
      escapeCsv(vol.interest),
      escapeCsv(vol.message),
      vol.dateRegistered
    ].join(',');
  });

  const csvContent = [csvHeaders.join(','), ...csvRows].join('\n');
  
  // Set headers to trigger file download in browser
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=nayepankh_volunteers_report.csv');
  res.status(200).send(csvContent);
});

// ----------------------------------------------------
// DEFAULT ROUTING FOR DIRECT ACCESS
// ----------------------------------------------------
// Route admin.html explicitly so we can protect it
app.get('/admin.html', (req, res) => {
  // If not authenticated, serve admin page but UI will show login
  // Alternatively, we can let the client-side JavaScript handle it via API check
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Wildcard fallback to redirect to main landing page
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start listening
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
