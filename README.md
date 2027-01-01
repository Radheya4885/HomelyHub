# HomelyHub

Full-stack accommodation booking app built with **React (Vite + Redux Toolkit)** and **Express (Node.js)**.

## Project Structure

```
Homelyhub/
├── backend/
│   ├── index.js                 # Express server (port 8080)
│   ├── controllers/             # propertyController, authController, bookingController, tripController
│   ├── routes/                  # propertyRoutes, userRoutes, bookingRoutes
│   ├── Models/                  # propertyModel, userModel, bookingModel
│   ├── utils/                   # db, localStore, seedData, APIFeatures, ImagekitIO
│   ├── .env                     # Local dev environment variables
│   └── .env.example             # Optional MongoDB / ImageKit / Gemini configuration
└── frontend/
    ├── index.html
    ├── vite.config.js           # Dev server (port 5173) proxying /api -> http://localhost:8080
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── ai/aiDescription.js
        ├── utils/axios.js
        ├── css/                 # Home.css, Accomodation.css, Payment.css
        ├── store/               # Redux slices & actions
        └── components/          # home, propertyDetails, payment, accomodation, myBookings, user
```

## Running Locally

Start both servers in separate terminals:

```powershell
# Backend (http://localhost:8080)
cd F:\Projects\Homelyhub\backend
npm start

# Frontend (http://localhost:5173)
cd F:\Projects\Homelyhub\frontend
npm run dev
```

*(If PowerShell blocks `npm`, use `npm.cmd` instead.)*

## Demo Login

The backend seeds sample listings and a demo host account automatically when running in local JSON fallback mode:

- **Email:** `demo@homelyhub.com`
- **Password:** `password123`

## Optional External Services

Edit `backend/.env` (see `backend/.env.example`) to enable:
- `MONGO_URI` — Connect to a real MongoDB instance (local or Atlas) instead of `./data/*.json`.
- `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT` — Upload images to ImageKit.
- `GEMINI_API_KEY` — Generate listing descriptions via Gemini AI (falls back to a smart template when unset).
