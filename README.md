# NayePankh Foundation - Full Stack Volunteer Registration System

A modern, responsive, and secure **Full Stack Volunteer Registration System** developed for **NayePankh Foundation** as part of the Front-End / Full-Stack Development selection task.

This project features a complete landing page with interactive elements connected to a Node.js/Express backend, utilizing an embedded file database, admin session authentication, a dashboard, and report download capabilities.

---

## 🌟 Core Features

### 👤 Volunteer Registration System
- On-ground registration form capturing: Full Name, Email, Phone, Area of Interest, and Message.
- Field validation and real-time asynchronous API submissions (`fetch`/AJAX).
- Custom animated Toast notification alerts for success/failure feedback.

### 🌓 Toggleable Dark Mode
- Smooth transition between light and dark themes across all pages (Landing and Admin Dashboard).
- Caches preference dynamically in the client's `localStorage` for visual consistency.

### 🍲 Dynamic Sponsorship Calculator
- Interactive range slider and presets (₹1,000 to ₹10,000) that dynamically compute the tangible outcome of a donation (Nutritious meals, school bags/uniform kits, menstrual hygiene packs).

### 🛡️ Administrative Dashboard & Security
- **Authentication**: Protected admin panel access supported by session tracking (`express-session`).
- **Default Login Credentials**: 
  - **Username**: `admin`
  - **Password**: `admin123`
- **Volunteers Management**:
  - Summarized stats widgets showing total registered count, main preferred interest area, and new submissions (last 24 hours).
  - Searchable filter bar to query registrations instantly by name/email/phone.
  - Category dropdown filter to filter records by specific initiatives.
  - Delete capability to safely manage/remove registrations.

### 📥 Dynamic Reports
- **CSV Report Generator**: Generates a standard comma-separated format document of all current registrants including register times and messages. Initiated with a simple button click directly on the dashboard.

---

## 📂 Repository Structure

```text
nayepankh-webpage/
│
├── public/                 # Static Frontend client assets
│   ├── assets/
│   │   └── hero_banner.png # Custom vector illustration
│   ├── index.html          # Landing page & registration form
│   ├── app.js              # Theme manager & dynamic donation calculator
│   ├── admin.html          # Admin login and dashboard panel
│   ├── admin.js            # Admin authentication & dashboard render logic
│   └── styles.css          # Unified styling sheet for pages & themes
│
├── server.js               # Node.js / Express backend server
├── database.json           # Local JSON database (automatically initialized)
├── package.json            # Node.js dependencies and script configs
└── README.md               # Project documentation
```

---

## 🛠️ Tech Stack & Dependencies

- **Frontend**: HTML5 (Semantic elements & ARIA tags), CSS3 (Custom variables, responsive grids, keyframes), Vanilla JavaScript (ES6, Intersection Observer API).
- **Backend**: Node.js, Express.js (REST API, routing, static folders).
- **Authentication**: `express-session` for secure administrative cookie sessions.
- **Database**: Self-contained JSON file storage (`database.json`) for seamless zero-install deployment across systems.

---

## 🚀 REST API Reference

| Endpoint | Method | Auth | Description |
| :--- | :--- | :---: | :--- |
| `/api/register` | `POST` | Public | Submits a new volunteer registration form. |
| `/api/admin/login` | `POST` | Public | Authenticates admin credentials and opens session. |
| `/api/admin/logout` | `POST` | Public | Terminates active admin session. |
| `/api/admin/status` | `GET` | Public | Returns true/false authentication status. |
| `/api/admin/volunteers` | `GET` | Admin | Fetches list of registered volunteers sorted by date. |
| `/api/admin/volunteers/:id`| `DELETE`| Admin | Deletes a volunteer registration. |
| `/api/admin/report` | `GET` | Admin | Streams volunteer list as a downloadable CSV. |

---

## 💻 How to Run Locally

Since this is a Node.js full stack application, you need to start the server backend to run it:

1. Clone or download this project.
2. Open your terminal in the `nayepankh-webpage` root folder.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. Open your web browser and go to:
   - **User Landing Page**: [http://localhost:3000](http://localhost:3000)
   - **Admin Dashboard**: [http://localhost:3000/admin.html](http://localhost:3000/admin.html) (Credentials: `admin` / `admin123`)

---

## 📄 License & Affiliation
This project was created as a submission for the NayePankh Foundation internship program. All brand names, logos, and initiatives belong to the **NayePankh Foundation**.
