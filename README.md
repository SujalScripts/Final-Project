# Final-Project

## MedQR — QR Healthcare Emergency System

A full-stack web application that generates a personal QR code for each patient. When scanned by a doctor or first responder, it instantly displays critical medical information — blood group, allergies, conditions, medications, and emergency contacts — with **no login required**.

---

## How the QR System Works
```
Patient registers → Profile saved in MongoDB → UUID generated → QR code encodes URL
                                                                         ↓
Doctor scans QR → Opens /patient/{UUID} in browser → API fetches public data → Emergency page renders
```

**Security model:**
- The QR code contains only a `UUID v4` (e.g. `3f7a9b12-…`) embedded in a URL
- All medical data lives in MongoDB — never inside the QR
- The UUID is hard to guess (122 bits of randomness)
- Sensitive fields like `privateNotes` are never returned by the public endpoint
- A patient can regenerate a new UUID at any time, instantly invalidating the old QR

---

## Project Structure

```
qr-health-system/
├── backend/
│   ├── config/
│   │   └── db.js               ← MongoDB connection
│   ├── middleware/
│   │   └── auth.js             ← JWT verification middleware
│   ├── models/
│   │   ├── User.js             ← Auth credentials model
│   │   └── Patient.js          ← Medical data model (with toPublicJSON)
│   ├── routes/
│   │   ├── auth.js             ← POST /register, /login, GET /me
│   │   ├── patient.js          ← GET /scan/:id (public) + CRUD (protected)
│   │   └── qr.js               ← POST /generate, GET /download
│   ├── utils/
│   │   ├── qrGenerator.js      ← QR image generation (qrcode npm)
│   │   └── token.js            ← JWT sign helper
│   ├── seed.js                 ← Demo data seeder
│   ├── server.js               ← Express app entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.jsx  ← Global auth state (login/logout/refresh)
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── TagInput.jsx     ← Multi-value tag input (allergies etc.)
    │   ├── pages/
    │   │   ├── HomePage.jsx     ← Landing page
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── ProfileSetupPage.jsx  ← Step 2: medical profile form
    │   │   ├── DashboardPage.jsx     ← View/edit profile + QR code
    │   │   └── EmergencyPage.jsx     ← PUBLIC: shown when QR is scanned
    │   ├── utils/
    │   │   └── api.js           ← Axios client with JWT interceptor
    │   ├── App.jsx              ← Router + protected routes
    │   ├── main.jsx
    │   └── index.css            ← Global design system
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Prerequisites

- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

---

## Local Setup — Step by Step

### 1. Clone and navigate

```bash
git clone <repo-url>
cd qr-health-system
```

### 2. Backend setup

```bash
cd backend
npm install

# Create your .env file from the example
cp .env.example .env
```

Edit `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/qr-health-system
JWT_SECRET=change-this-to-a-long-random-string-in-production
PORT=5000
FRONTEND_URL=http://localhost:5173
APP_BASE_URL=http://localhost:5173
```

Start MongoDB locally (if not using Atlas):
```bash
mongod --dbpath /data/db
```

Start the backend:
```bash
npm run dev   # uses nodemon for hot reload
# or
npm start
```

The API will be at: `http://localhost:5000`

### 3. Frontend setup

```bash
cd ../frontend
npm install
npm run dev
```

The app will be at: `http://localhost:5173`

> **Note:** The Vite dev server proxies `/api` requests to `localhost:5000`, so no CORS issues during development.

### 4. (Optional) Seed example data

```bash
cd backend
node seed.js
```

This creates a demo account you can log in with immediately:
- **Email:** `demo@medqr.com`
- **Password:** `Demo@1234`

---

## API Reference

### Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | None | Create account |
| POST | `/api/auth/login` | None | Login, returns JWT |
| GET | `/api/auth/me` | JWT | Get current user |

### Patient

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| **GET** | `/api/patient/scan/:publicId` | **None** | Emergency scan page data |
| POST | `/api/patient/profile` | JWT | Create patient profile |
| GET | `/api/patient/profile` | JWT | Get own full profile |
| PUT | `/api/patient/profile` | JWT | Update profile |

### QR Code

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/qr/generate` | JWT | Generate / regenerate QR |
| GET | `/api/qr/download` | JWT | Get current QR data URL |

---

## User Flow

```
1. Register at /register
        ↓
2. Fill medical profile at /setup (redirected automatically)
        ↓
3. QR code auto-generated → Dashboard shows it
        ↓
4. Download QR → Print / save to phone
        ↓
5. Emergency: doctor scans QR → /patient/{uuid} opens → medical info visible instantly
```

---

## Security Considerations

| Concern | Mitigation |
|---------|------------|
| QR contains sensitive data | UUID only — medical data is server-side |
| Brute-force UUID guessing | UUID v4 = 2^122 possibilities |
| Stolen QR | Patient can regenerate UUID from dashboard |
| Password security | bcrypt with cost factor 12 |
| JWT security | 7-day expiry, secret in env variable |
| API abuse | Rate limiting: 100 req/15min globally, 20 req/15min on auth |
| XSS/injection | Helmet headers + mongoose schema validation |
| Private data leakage | `toPublicJSON()` explicitly excludes sensitive fields |

---

## Example Data

After running the seed script, the demo patient profile looks like this:

```json
{
  "firstName": "Arjun",
  "lastName": "Sharma",
  "age": 34,
  "bloodGroup": "O+",
  "allergies": ["Penicillin", "Peanuts"],
  "conditions": ["Type 2 Diabetes", "Mild Hypertension"],
  "medications": ["Metformin 500mg (twice daily)", "Lisinopril 10mg (once daily)"],
  "emergencyContacts": [
    { "name": "Priya Sharma", "relationship": "Spouse", "phone": "+91 98765 43210" },
    { "name": "Rajesh Sharma", "relationship": "Brother", "phone": "+91 91234 56789" }
  ]
}
```

---

## Production Deployment Checklist

- [ ] Change `JWT_SECRET` to a cryptographically random 64-char string
- [ ] Use MongoDB Atlas with authentication enabled
- [ ] Set `NODE_ENV=production`
- [ ] Update `APP_BASE_URL` and `FRONTEND_URL` to your production domain
- [ ] Enable HTTPS (required for QR URLs to be scannable on most phones)
- [ ] Set up a process manager (PM2) for the backend
- [ ] Build frontend: `npm run build` → serve `dist/` via nginx
- [ ] Consider adding Cloudflare or a CDN for the emergency page (sub-2s load time)

---

## Future Enhancements

- 🌐 **Multi-language support** — i18n for the emergency page (Hindi, Tamil, etc.)
- 📱 **NFC support** — embed the same UUID in an NFC tag on a medical wristband
- 🖨️ **Print card generator** — styled ID-card layout with QR + key info
- 🌙 **Dark mode** — CSS variable based, easy to add
- 🔔 **Notification on scan** — alert the patient when their QR is accessed
- 👨‍⚕️ **Doctor portal** — verified doctors can add notes to patient records
- 📊 **Audit log** — track when and where the QR was scanned

---

## License

MIT — free to use, modify, and deploy.
>>>>>>> 20dc768 (Added QR Health System)
