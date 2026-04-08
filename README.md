# 🎫 QueueLess — Skip the Line, Not the Service

A full-stack real-time queue management system for hospitals, banks, and government offices.

---

## 📁 Folder Structure

```
queueless/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Signup, login, profile
│   │   ├── placesController.js    # Nearby places + queue info
│   │   ├── tokenController.js     # Book, cancel, check-in tokens
│   │   └── adminController.js     # Queue management for admins
│   ├── middleware/
│   │   └── auth.js                # JWT + role guards
│   ├── models/
│   │   ├── User.js                # User schema (user/admin roles)
│   │   ├── Place.js               # Service location schema
│   │   ├── Queue.js               # Daily queue state
│   │   └── Token.js               # Individual booking tokens
│   ├── routes/
│   │   ├── auth.js
│   │   ├── places.js
│   │   ├── queues.js
│   │   ├── tokens.js
│   │   └── admin.js
│   ├── utils/
│   │   └── socketHandler.js       # WebSocket room logic
│   ├── seed.js                    # Demo data seeder
│   ├── server.js                  # Express + Socket.io entry
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── shared/
    │   │       └── Layout.js      # Sidebar + mobile nav
    │   ├── contexts/
    │   │   ├── AuthContext.js     # JWT auth state
    │   │   └── SocketContext.js   # Socket.io client
    │   ├── pages/
    │   │   ├── LoginPage.js
    │   │   ├── SignupPage.js
    │   │   ├── DashboardPage.js   # Home with active tokens
    │   │   ├── PlacesPage.js      # Browse/search places
    │   │   ├── PlaceDetailPage.js # Live queue + book token
    │   │   ├── TokenDetailPage.js # Token tracker + QR code
    │   │   ├── MyTokensPage.js    # All user bookings
    │   │   ├── ProfilePage.js     # Settings + language
    │   │   ├── AdminPage.js       # Admin: manage places
    │   │   └── AdminQueuePage.js  # Admin: live queue control
    │   ├── utils/
    │   │   ├── api.js             # Axios instance with JWT
    │   │   └── helpers.js         # Formatters + translations
    │   ├── App.js
    │   ├── index.js
    │   └── index.css              # Tailwind + custom classes
    ├── tailwind.config.js
    └── package.json
```

---

## 🚀 Local Setup

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & install

```bash
# Backend
cd queueless/backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment

```bash
cd backend
cp .env.example .env
# Edit .env with your values:
#   MONGODB_URI=mongodb://localhost:27017/queueless
#   JWT_SECRET=your_super_secret_key
#   CLIENT_URL=http://localhost:3000
```

### 3. Seed demo data

```bash
cd backend
node seed.js
```

### 4. Run both servers

**Terminal 1 – Backend:**
```bash
cd backend
npm run dev        # Runs on http://localhost:5000
```

**Terminal 2 – Frontend:**
```bash
cd frontend
npm start          # Runs on http://localhost:3000
```

### 5. Open the app

Visit **http://localhost:3000**

**Demo accounts:**
| Role  | Email             | Password    |
|-------|-------------------|-------------|
| User  | user@demo.com     | password123 |
| Admin | admin@demo.com    | password123 |

---

## 🌐 API Reference

### Auth
| Method | Endpoint           | Description         |
|--------|--------------------|---------------------|
| POST   | /api/auth/signup   | Create account      |
| POST   | /api/auth/login    | Login, get JWT      |
| GET    | /api/auth/me       | Get current user    |
| PUT    | /api/auth/profile  | Update profile      |

### Places
| Method | Endpoint           | Description              |
|--------|--------------------|--------------------------|
| GET    | /api/places        | List places (+ filters)  |
| GET    | /api/places/:id    | Place detail + queue     |
| POST   | /api/places        | Create place (admin)     |

### Tokens
| Method | Endpoint              | Description        |
|--------|-----------------------|--------------------|
| POST   | /api/tokens/book      | Book a token       |
| GET    | /api/tokens/my        | My token history   |
| GET    | /api/tokens/:id       | Token detail + ETA |
| DELETE | /api/tokens/:id       | Cancel token       |
| POST   | /api/tokens/:id/checkin | QR check-in      |

### Admin
| Method | Endpoint                        | Description           |
|--------|---------------------------------|-----------------------|
| GET    | /api/admin/places               | My managed places     |
| GET    | /api/admin/queue/:placeId       | Full queue status     |
| POST   | /api/admin/queue/:placeId/next  | Call next token       |
| PUT    | /api/admin/queue/:placeId/settings | Update queue      |
| POST   | /api/admin/queue/:placeId/reset | Reset today's queue   |
| PUT    | /api/admin/token/:tokenId       | Update token status   |

---

## ⚡ WebSocket Events

### Client → Server
| Event        | Payload     | Description              |
|--------------|-------------|--------------------------|
| join_place   | placeId     | Subscribe to queue room  |
| leave_place  | placeId     | Unsubscribe from room    |
| join_user    | userId      | Subscribe to user alerts |

### Server → Client
| Event               | Description                        |
|---------------------|------------------------------------|
| queue_update        | Live queue state change            |
| token_status_update | Your token status changed          |
| your_turn_soon      | 2 tokens ahead of you              |
| queue_reset         | Queue was reset by admin           |

---

## ☁️ Deployment

### Option A — Railway (Recommended, Free)

```bash
# Install Railway CLI
npm install -g @railway/cli
railway login

# Deploy backend
cd backend
railway init
railway up

# Set env vars in Railway dashboard:
# MONGODB_URI, JWT_SECRET, CLIENT_URL

# Deploy frontend (set REACT_APP_API_URL to your Railway backend URL)
cd ../frontend
railway init
railway up
```

### Option B — Render + Netlify

**Backend on Render:**
1. Create new Web Service → connect GitHub
2. Root: `backend/`, Build: `npm install`, Start: `node server.js`
3. Add env vars: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`

**Frontend on Netlify:**
1. Build: `npm run build`, Publish: `build/`
2. Add `REACT_APP_API_URL=https://your-render-backend.onrender.com/api`
3. Add `REACT_APP_SOCKET_URL=https://your-render-backend.onrender.com`
4. Create `frontend/public/_redirects` with: `/* /index.html 200`

### Option C — Docker Compose

```yaml
# docker-compose.yml (place in project root)
version: '3.8'
services:
  mongo:
    image: mongo:6
    volumes: [mongo_data:/data/db]

  backend:
    build: ./backend
    ports: ["5000:5000"]
    env_file: ./backend/.env
    depends_on: [mongo]

  frontend:
    build: ./frontend
    ports: ["3000:80"]
    environment:
      - REACT_APP_API_URL=http://localhost:5000/api
      - REACT_APP_SOCKET_URL=http://localhost:5000

volumes:
  mongo_data:
```

```bash
docker-compose up --build
```

---

## ✨ Features

- ✅ JWT Authentication (user & admin roles)
- ✅ Location-based place discovery (MongoDB 2dsphere)
- ✅ Digital token booking with QR codes
- ✅ Real-time queue updates via Socket.io
- ✅ Push-style in-app notifications ("2 ahead of you!")
- ✅ Admin panel: call next, pause, announce, reset
- ✅ Multi-language UI (English, Hindi, Punjabi)
- ✅ Mobile-first responsive design
- ✅ QR code check-in system
- ✅ Estimated wait time calculation

## 🔮 Bonus Integrations (extend these)

**SMS Alerts** — Add Twilio:
```bash
npm install twilio
```
```js
// In adminController.js callNextToken:
const client = require('twilio')(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);
await client.messages.create({
  body: `Your token #${tokenNumber} is next at ${placeName}!`,
  from: process.env.TWILIO_FROM,
  to: upcomingToken.userId.phone,
});
```

**Push Notifications** — Add Firebase Cloud Messaging (FCM) to send browser push notifications when app is in background.
