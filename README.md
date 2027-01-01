# HomelyHub

> **A fast, full-stack direct stays & hosting platform for India** — combining curated stays, an Airbnb-style search experience, zero-fee **LinkPe UPI** payments, interactive **Google Maps**, **verified-stay reviews**, **Dark Mode**, and an **ML-ready Host Business Suite**.

## 🌐 Live Demo

- **Production / Vercel:** https://homelyhub-radheya310305-1211s-projects.vercel.app
- **GitHub Repository:** https://github.com/Radheya4885/HomelyHub

### Demo Account (Seeded)
- **Email:** `demo@homelyhub.com`
- **Password:** `password123` *(or click **Use demo@homelyhub.com** on `/login`)*

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph Client["Frontend (React 18 + Vite 6 + Redux Toolkit)"]
        Landing["/ — Brand Landing Page (Fraunces + Inter)"]
        Stays["/stays — 65 Stays · 5-Col Grid · 30/Page"]
        Header["2-Row Header + Search Notch (Where · When · Who)"]
        Details["/propertylist/:id — Gallery · StayCalendar · Map · Reviews"]
        Checkout["/payment/:id — 2-Col Checkout + LinkPe UPI QR"]
        Host["/host/dashboard — Business Suite & Churn CSV Export"]
    end

    subgraph Serverless["Backend API (Express 4 / Vercel Serverless /api)"]
        Cache["ResponseCache (Pre-gzipped Buffers + O(1) Ratings)"]
        Auth["JWT Auth (httpOnly Cookie + Bearer)"]
        Booking["Booking Engine (Server Price + Overlap Guard)"]
        Reviews["Reviews Engine (Verified-Stay Gate)"]
        HostAPI["Host Analytics & ML Feature Builder"]
    end

    subgraph Data["Dual-Mode Data Layer"]
        Mongo["MongoDB (Mongoose) — when MONGO_URI is set"]
        JSON["Local JSON Store (backend/data/*.json / /tmp on Vercel)"]
    end

    subgraph External["Zero-Key / Optional Integrations"]
        LinkPe["LinkPe UPI (upi://pay + QRious QR + WhatsApp)"]
        Maps["Google Maps Embed (Map / Satellite / Zoom)"]
        ImageKit["ImageKit (Optional cloud uploads)"]
        Gemini["Gemini API (Optional AI descriptions)"]
    end

    Client -->|"/api/* (gzip)"| Cache
    Cache --> Auth & Booking & Reviews & HostAPI
    Auth & Booking & Reviews & HostAPI --> Mongo & JSON
    Checkout --> LinkPe
    Details --> Maps
    HostAPI --> ImageKit & Gemini
```

---

## ✨ Key Features

### Guest Experience
- **Dedicated Brand Landing Page (`/`):** Editorial typography (`Fraunces` + `Plus Jakarta Sans` + `Inter`), *Who we are*, *What we provide*, *For Travelers vs. Property Owners*, and *How it works* — completely separate from the stays marketplace.
- **Marketplace (`/stays`):** **65 seeded stays** across India, **5 properties per row** on desktop, **30 per page** pagination, shimmer skeleton loaders, hover prefetching, rating badges, and persistent **Wishlist** heart toggles (`/wishlist`).
- **2-Row Airbnb-Style Header & Search Notch:**
  - Category tabs: `All`, `Homes`, `Flats`, `Guest Houses`, `Hotels`.
  - Interactive **`Where · When · Who`** pill notch with 12 suggested destinations, dual-month **`dd/m/y`** calendar, and Adults/Children steppers.
- **Advanced Filter Modal:** Portaled cleanly over the page with a max price slider, min/max inputs, room type selector, and 7 amenity checkboxes.
- **Property Details (`/propertylist/:id`):**
  - Full-screen photo gallery modal.
  - **Custom `StayCalendar` (`dd/m/y`):** Zero-dependency dual-month interactive calendar with hover range preview, crossed-out booked dates, and quick-stay presets (`1 Night`, `2 Nights`, `3 Nights`, `1 Week`).
  - **Interactive Google Maps (`PropertyMap`):** Pinned to each property's area/city/state/pincode with **Map / Satellite** switcher, **Zoom** controls, **Copy Address**, **Directions**, and **Open in Maps**.
  - **Verified-Stay Reviews:** Average score card, 1–5★ distribution bars, author Edit/Delete controls, and backend `403` restriction so only guests who booked the stay can review.
- **Upgraded Checkout & LinkPe UPI (`/payment/:propertyId`):**
  - 2-column checkout with trip details, payment mode selector (**QR Code**, **UPI App Deep Link**, **Shareable LinkPe Link**), itemized `₹0` fee breakdown, and server-verified totals.
  - Portaled **LinkPe UPI modal** with live `QRious` QR code, 5:00 countdown timer, copyable UPI ID, **Pay with UPI App** (`upi://pay`), **Open LinkPe**, **Copy Link**, **WhatsApp share**, and live **UTR reference** validation.
- **Bookings & Account:** `/user/mybookings`, `/user/mybookings/:bookingId` (with **Cancel booking** freeing dates immediately), `/profile` (edit info & change password), `/forgot-password`, and `/reset-password/:token`.
- **Site-Wide Dark Mode:** Persistent Sun/Moon toggle (`localStorage` + `prefers-color-scheme`) covering every route, modal, form, and map view (keeping the UPI QR frame white for reliable scanning).

### Property Owner (Host Business Suite — `/host/dashboard`)
- **Overview Tab:** Revenue, verified UPI total, bookings, average stay & booking lead time, **Repeat Guest Rate**, Host Rating, Today's Operations Snapshot (*Arriving Today*, *Currently Hosting*, *Departing Today*, *Upcoming*), **Monthly Revenue Trend** chart, and **Revenue by Property Type** bars.
- **Bookings & Schedule Tab:** Filter chips, search across guest/property/UTR, **exact check-in & check-out dates (`dd/m/y`) + times**, 1-click **Verify Paid** for LinkPe UPI transfers, and live **Stay Stage selector** (`Expected` / `Checked In` / `Checked Out`).
- **Pricing & Listings Tab:** Compares every listing against nearby city/type averages and recommends rate adjustments with 1-click **Apply**, **Copy Share Link**, and **Edit** shortcuts.
- **Retention & ML-Ready Tab:** Computes per-guest behavioral vectors and exports **`homelyhub_guest_churn_features.csv`** (`GET /api/v1/rent/host/export-churn-csv`) ready for Python (`pandas` / `scikit-learn` / `XGBoost`) churn modeling.
- **Host Listings (`/accomodation`, `/accomodationform/:id`):** Create, edit, and delete listings with photo URL/JPEG upload and AI-assisted description generation.

---

## ⚡ Performance Engineering
- **Removed `antd` & `moment` completely** by replacing `RangePicker` with custom `StayCalendar.jsx` (`3,132` → `1,732` transformed modules; `431 kB` `antd-vendor` eliminated!).
- **Route-level code splitting** (`React.lazy` + `Suspense`) + manual vendor chunks (`react-vendor`, `redux-vendor`, `icons-vendor`).
- **Backend pre-gzipped response cache** (`backend/utils/responseCache.js`) + mtime-aware in-memory JSON store + memoized review summary map (`0.1 ms` warm server latency on listings & details, `0.6–1.0 ms` on Host Hub dashboard!).
- **Hover prefetching** on listing cards preloads both the detail chunk and JSON before click.
- **Security:** Authoritative server-side price calculation (blocks tampered client amounts) and `409 Conflict` date-overlap double-booking protection.

---

## 🔌 REST API Summary (`/api`)

| Group | Method & Route | Purpose |
| --- | --- | --- |
| **Health** | `GET /api/health` | Service status check |
| **Listings** | `GET /api/v1/rent/listing` | Filter (`city`, `guests`, `propertyType`, `roomType`, `minPrice`, `maxPrice`, `amenities`), paginate (`page`, `limit=30`), returns ratings |
| | `GET/PATCH/DELETE /api/v1/rent/listing/:id` | Get detail, owner edit, owner delete |
| **Reviews** | `GET/POST /api/v1/rent/listing/:id/reviews` | Ratings breakdown + verified-stay restricted POST |
| | `PATCH/DELETE /api/v1/rent/listing/:id/reviews/:reviewId` | Owner edit / delete review |
| **Users** | `POST /api/v1/rent/user/{signup,login,forgotPassword}` | Authentication & dev reset token |
| | `GET /api/v1/rent/user/{logout,me,myAccommodation,wishlist}` | Session, host properties, saved stays |
| | `PATCH /api/v1/rent/user/{updateMe,updateMyPassword,resetPassword/:token}` | Profile & password updates |
| | `POST /api/v1/rent/user/{newAccommodation,generateDescription,wishlist/:propertyId}` | Create listing, AI description, toggle wishlist |
| **Bookings** | `GET /api/v1/rent/user/booking` | Current user's bookings |
| | `POST /api/v1/rent/user/booking/{create-order,verify-payment}` | LinkPe UPI order + server-priced booking confirmation |
| | `GET/DELETE /api/v1/rent/user/booking/:bookingId` | Booking detail & cancellation (frees dates) |
| **Host Hub** | `GET /api/v1/rent/host/dashboard` | KPIs, ops snapshot, charts, smart pricing, guest features |
| | `GET /api/v1/rent/host/export-churn-csv` | Download ML-ready churn CSV dataset |
| | `PATCH /api/v1/rent/host/bookings/:bookingId/{verify-payment,checkin-status}` | Verify UPI / update check-in stage |
| | `PATCH /api/v1/rent/host/listings/:propertyId/apply-price` | Apply smart suggested nightly rate |

---

## 📁 Folder Structure

```text
HomelyHub/
├── api/index.js                  # Vercel serverless Express entry
├── vercel.json                   # Build, outputDirectory, & API/SPA rewrites
├── package.json                  # Root dependencies for serverless bundling
├── backend/
│   ├── index.js                  # Express app (export default + local listener)
│   ├── controllers/              # auth, booking, host, property, review, trip
│   ├── routes/                   # booking, host, property, user
│   ├── Models/                   # booking, property, review, user (dual-mode)
│   ├── utils/                    # APIFeatures, db, localStore, responseCache, seedData, ImagekitIO
│   ├── data/                     # Pre-seeded JSON snapshots (65 stays, 150 reviews)
│   └── .env.example
└── frontend/
    ├── index.html                # Google Fonts (Fraunces, Plus Jakarta Sans, Inter)
    ├── vite.config.js            # Dev proxy + manual chunk splitting
    └── src/
        ├── App.jsx, main.jsx     # Lazy routing + ThemeProvider + ErrorBoundary
        ├── context/ThemeContext.jsx
        ├── utils/                # axios.js, formatDate.js
        ├── store/                # Redux slices (Property, PropertyDetails, User, Booking, Payment, Accomodation)
        ├── css/                  # Home.css, Accomodation.css, Payment.css
        └── components/           # home (LandingPage, Header, SearchNotch, PropertyList, FilterModal), propertyDetails (StayCalendar, PropertyMap, PaymentForm, ReviewsSection), payment, host, myBookings, accomodation, user
```

---

## 🛠️ Run Locally

```powershell
# Backend (http://localhost:8080)
cd backend
npm install
npm start

# Frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

*(On Windows PowerShell, use `npm.cmd` if script execution is restricted.)*

### Optional Environment Variables (`backend/.env` or Vercel Env Vars)
- `MONGO_URI` — Connect to MongoDB Atlas / local MongoDB (otherwise uses local JSON store, or `/tmp` on Vercel serverless).
- `MERCHANT_UPI_ID` / `MERCHANT_NAME` — Your real UPI ID for live LinkPe UPI transfers (default demo placeholder: `homelyhub@upi`).
- `IMAGEKIT_PUBLIC_KEY` / `IMAGEKIT_PRIVATE_KEY` / `IMAGEKIT_URL_ENDPOINT` — Enable ImageKit cloud photo uploads.
- `GEMINI_API_KEY` — Enable live Gemini AI property descriptions.
- `JWT_SECRET` — Strong secret key for signing JWTs in production.
