# Royal Touch Event — Event Management System

> *"Turning Your Special Moments Into Royal Memories."*  
> A University Software Engineering Project — Department of Computer Science and Engineering, Uttara University, Bangladesh.

---

## 1. Project Overview

**Royal Touch Event** is a full-stack, responsive Event Management System built with **React**, **Vite**, **Tailwind CSS**, **React Router**, and **Firebase (Cloud Firestore + Firebase Authentication)**. It provides:

- A **Public Website** for browsing event services, comparing packages in BDT (`৳`), viewing the gallery, checking date availability, submitting contact inquiries, and booking events.
- A **Client Dashboard** (`/dashboard`) where registered clients track booking statuses, manage guest lists & RSVP counts, submit simulated Bangladesh demo payments (bKash, Nagad, Rocket, Card, Cash), print invoices/PDFs, and view notifications.
- A separate **Admin Panel** (`/admin`) with an emerald-and-gold layout for approving/rejecting bookings with transactional double-booking prevention, managing packages, vendors, printable vendor work orders, monthly calendar scheduling, payment verification, operational expenses, profit calculations, notifications, and CSV/printable reports.
- **English / বাংলা (EN / BN)** bilingual switcher persisted in `localStorage` with `Asia/Dhaka` date formatting and integer BDT (`৳`) currency throughout.

---

## 2. Technology Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router DOM, Lucide React
- **Charts:** Recharts (Admin Overview & Reports)
- **Backend & Database:** Firebase Modular SDK (Cloud Firestore + Firebase Authentication)
- **Hosting:** Firebase Hosting (SPA rewrite configured in `firebase.json`)
- **State Management:** React Context API (`AuthContext`, `LanguageContext`) & React Hooks

---

## 3. Folder Structure

```text
royal-touch-event/
├── src/
│   ├── assets/images/           # High-resolution local event photography
│   ├── components/              # Navbar, Footer, PackageCard, ProtectedRoute, ConfirmDialog, ErrorBoundary
│   ├── context/                 # AuthContext, LanguageContext
│   ├── data/                    # Sample packages, service categories, gallery, vendors, testimonials
│   ├── firebase/                # Firebase SDK init, connection test, structured error handler
│   ├── layouts/                 # PublicLayout, ClientLayout, AdminLayout
│   ├── pages/
│   │   ├── public/              # Home, About, Services, Packages, PackageDetails, Gallery, Contact, Book, Auth
│   │   ├── client/              # Overview, My Bookings, Guest List, Demo Payments, Invoices, Notifications, Profile
│   │   └── admin/               # Dashboard, Bookings, Events, Calendar, Packages, Clients, Vendors, Work Orders, Guests, Payments, Expenses, Notifications, Reports, Settings
│   ├── services/                # Firestore CRUD, transactional double-booking prevention, sample initializer
│   ├── translations/            # EN / বাংলা translation dictionary
│   ├── types/                   # TypeScript domain models
│   └── utils/                   # BDT formatter, Asia/Dhaka date helpers, reservation key builder, CSV export
├── firebase-applet-config.json  # Provisioned Firebase project configuration
├── firebase-blueprint.json      # Firestore schema blueprint
├── firestore.rules              # Hardened RBAC & schema-enforcing security rules
├── firestore.indexes.json       # Composite Firestore indexes
├── firebase.json                # Firebase Hosting SPA rewrite & Firestore config
└── .env.example                 # Optional environment variable overrides
```

---

## 4. Firestore Database Structure

| Collection | Purpose |
| :--- | :--- |
| `users` | Client and admin profiles keyed by Firebase Auth `uid` |
| `packages` | Event packages with category, integer BDT price, services list, maxGuests, active/featured flags |
| `bookings` | Client event bookings with package snapshot, venueKey, teamId, status workflow |
| `reservations` | Deterministic IDs (`venue_{venueKey}_{YYYY-MM-DD}`, `team_{teamId}_{YYYY-MM-DD}`) preventing double booking |
| `vendors` | Event service vendors across 7 categories |
| `workOrders` | Admin-issued vendor assignments with printable work order view |
| `guests` | Client-owned guest lists and RSVP counts linked to `bookingId` |
| `payments` | Simulated demo payment requests verified/rejected by admins |
| `expenses` | Admin-tracked operational expenses per event |
| `notifications` | In-app notifications and clearly labeled simulated Email/SMS preview records |
| `contactMessages` | Public website inquiries readable only by admins |
| `settings` | Public branding, hero copy, contact info, and one-time sample seed guard (`siteInfo`) |

---

## 5. Firebase Setup & Administrator Provisioning

### Authentication Providers
1. **Google Sign-In:** Configured automatically by AI Studio provisioning and works immediately via `signInWithPopup` (with instant verified email status).
2. **Email / Password Authentication (Optional):** To enable Email & Password registration/login in your Firebase Console:
   - Open [Firebase Console](https://console.firebase.google.com/) → Select your project → **Authentication → Sign-in method**.
   - Click **Email/Password**, toggle **Enable**, and save.
   - Under **Authentication → Settings → Authorized domains**, ensure `localhost` and your deployed Hosting domain are listed.

### Creating Additional Administrators Securely
Public registration **always** assigns `role: "client"` and Firestore Security Rules strictly forbid self-promotion. To promote a user to Administrator:
1. Have the user register or sign in once so their document appears in Firestore under `users/{uid}`.
2. Open **Firebase Console → Firestore Database → `users` → `{uid}`**.
3. Change the `role` field from `"client"` to `"admin"`.
4. The next time that user logs in, they are automatically routed to `/admin`.

### Initializing Demonstration Sample Data
Sign in as an Administrator, open **Admin Panel → Settings**, and click **Initialize Sample Data**. This one-time guarded action creates:
- 6 editable event packages (including Silver ৳25,000, Gold ৳55,000, Royal ৳95,000)
- 5 sample Dhaka vendors
- 1 clearly labeled sample confirmed booking with venue & team reservation locks
- 1 verified sample demo payment

---

## 6. Local Development & Firebase Hosting Deployment

### Local Development
```bash
npm install
npm run dev
```

### Production Build & Preview
```bash
npm run build
npm run preview
```

### Deploy Security Rules & Hosting via Firebase CLI
```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules,firestore:indexes
npm run build
firebase deploy --only hosting
```
`firebase.json` includes a catch-all SPA rewrite (`** -> /index.html`) so React Router routes work cleanly on direct loads and browser refreshes.

### Deploy to Render (Static Site — Recommended)
A `render.yaml` blueprint is included at the repository root. You can deploy via **Render → New → Blueprint** (auto-detected) or **Render → New → Static Site** with:
- **Build Command:** `npm install --include=dev && npm run build`
- **Publish Directory:** `dist`
- **Redirect / Rewrite Rule:** Source `/*` → Destination `/index.html` → Action `Rewrite`
- **Post-Deploy Step:** Add your `*.onrender.com` domain under **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works on Render.

---

## 7. Demo Payment Notice & Limitations

- **Demo Payments Only:** All bKash, Nagad, Rocket, Card, and Cash entries are simulated for academic demonstration. **No real money is charged** and no card numbers, PINs, or OTPs are collected.
- **Simulated Email/SMS Logs:** Email and SMS notifications are stored as clearly labeled preview records in Firestore rather than sent via paid third-party gateways.
- **Security Rules Review:** Always review and audit `firestore.rules` before sharing the project beyond academic demonstration.

---

## 8. Manual Testing Checklist (University Viva)

1. Register or sign in with Google as a client and confirm redirect to `/dashboard`.
2. Browse Packages, filter by category, and view Package Details.
3. Submit a booking request after checking date availability; verify it appears as `Pending`.
4. Sign in as Administrator (`/admin`) and approve the booking; confirm venue & team reservation locks appear in Calendar.
5. Submit a second booking with the same venue or team on the same date and attempt admin approval; confirm double-booking prevention displays: *"This date is already booked. Please select another available date."*
6. Assign a vendor via Work Orders and test the Print Sheet layout.
7. Add guests to the event, update RSVP statuses, and copy the shareable invitation message.
8. Submit a demo payment (bKash/Nagad/Rocket), verify it as Administrator, and confirm balance updates.
9. Open Invoices and click **Print Invoice / Save PDF**.
10. Mark the event `In Progress` → `Completed`, record an expense, and export CSV from Admin Reports.
11. Confirm clients cannot visit `/admin` or read other clients' bookings/guests/payments.
