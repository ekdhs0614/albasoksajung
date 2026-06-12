# README.md

This project was created using `Arkain Snap`.

---

## 📋 Project Overview

**알바 속사정 (Part-time Job Review Platform)** is a full-stack web application that empowers part-time job seekers by providing a transparent platform to read and write anonymous reviews about their workplaces. The platform helps users understand real working conditions, workplace atmosphere, and management styles before accepting a job offer.

### Key Features

- **User Authentication**: JWT-based authentication with bcrypt password encryption
- **Role-Based Access Control**: Separate roles for workers (USER) and employers (OWNER)
- **Anonymous Reviews**: Users can submit 1-5 star ratings with detailed text reviews while maintaining anonymity
- **AI-Powered Shop Management**: Automatic shop creation, classification, and duplicate detection from review data using NLP
- **Shop Discovery**: Browse shops with average ratings, review counts, and detailed review histories
- **Smart Shop Processing**: Automatic extraction of shop names from reviews, duplicate detection using similarity matching, and shop merging
- **Responsive Design**: Clean, intuitive UI optimized for job seekers exploring part-time opportunities

### Purpose

This platform bridges the information gap between job seekers and actual working conditions by aggregating authentic, anonymous worker feedback. Users can make informed decisions about part-time employment based on real experiences from other workers.

---

## 🛠 Technology Stack

| Category | Technology |
|----------|-----------|
| **Frontend** | React 18 + Vite, React Router DOM, Axios |
| **Backend** | Node.js 20.18.3, Express.js |
| **Database** | MongoDB 8.0 |
| **Authentication** | JWT (jsonwebtoken), bcryptjs |
| **NLP/Text Processing** | natural, compromise.js |
| **Package Manager** | npm 10.8.2 |
| **OS** | Ubuntu 22.04 |

---

## 📁 Directory Structure

```
albasoksajung/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection configuration
│   ├── models/
│   │   ├── User.js               # User schema (username, email, password, role)
│   │   ├── Shop.js               # Shop schema (name, category, ratings, aliases)
│   │   └── Review.js             # Review schema (rating, content, shop reference)
│   ├── routes/
│   │   ├── auth.js               # Authentication endpoints (register, login)
│   │   ├── reviews.js            # Review CRUD operations
│   │   └── shops.js              # Shop endpoints (list, detail, search)
│   ├── middleware/
│   │   └── auth.js               # JWT verification middleware
│   ├── utils/
│   │   ├── aiShopProcessor.js    # AI shop creation and processing logic
│   │   └── textSimilarity.js     # Similarity matching for duplicate detection
│   ├── server.js                 # Express server entry point
│   ├── package.json              # Backend dependencies
│   └── .env                       # Environment variables (MongoDB URI, JWT secret)
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx          # Homepage with review feed
│   │   │   ├── Login.jsx         # Login page
│   │   │   ├── Register.jsx      # Registration page
│   │   │   ├── ReviewForm.jsx    # Review creation form
│   │   │   ├── ShopDetail.jsx    # Shop detail page with all reviews
│   │   │   └── ShopList.jsx      # Shop listing page
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Navigation bar
│   │   │   ├── ReviewCard.jsx    # Review card component
│   │   │   └── StarRating.jsx    # Star rating component
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Authentication context provider
│   │   ├── services/
│   │   │   └── api.js            # Axios API service with interceptors
│   │   ├── App.jsx               # Main app component with routing
│   │   ├── App.css               # Global styles
│   │   ├── main.jsx              # React entry point
│   │   └── index.html            # HTML entry point
│   ├── vite.config.js            # Vite configuration
│   ├── package.json              # Frontend dependencies
│   └── .env                       # Frontend environment variables
│
└── README.md                      # This file
```

---

## 🚀 Installation & Setup Instructions

### Prerequisites
- Node.js 20.18.3 or higher
- npm 10.8.2 or higher
- Ubuntu 22.04 (or compatible Linux distribution)

### Step 1: Install MongoDB

```bash
# Create data directory
mkdir -p /data/db

# Add MongoDB repository and install
CODENAME=$(lsb_release -sc)
curl -fsSL https://www.mongodb.org/static/pgp/server-8.0.asc | gpg -o /usr/share/keyrings/mongodb-server-8.0.gpg --dearmor
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-8.0.gpg ] https://repo.mongodb.org/apt/ubuntu ${CODENAME}/mongodb-org/8.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-8.0.list
sudo apt-get update
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y mongodb-org
```

### Step 2: Start MongoDB

```bash
# Create logs directory
mkdir -p ~/mongod-logs

# Start MongoDB in background
nohup mongod --logpath ~/mongod-logs/mongod.log > /dev/null 2>&1 &

# Wait for MongoDB to start
sleep 5
```

### Step 3: Install Backend Dependencies

```bash
cd backend
npm install
cd ..
```

### Step 4: Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

### Step 5: Configure Environment Variables

**Backend (.env)**
```bash
cd backend
cat > .env << EOF
MONGODB_URI=mongodb://localhost:27017/albasoksajung
JWT_SECRET=your_jwt_secret_key_change_this_in_production
NODE_ENV=development
PORT=5000
EOF
cd ..
```

**Frontend (.env)**
```bash
cd frontend
cat > .env << EOF
VITE_API_URL=http://localhost:5000/apihttps://albasoksajung.web6: Start the Application

**Terminal 1 - Start Backend Server**
```bash
cd backend
node server.js
```

Expected output:
```
Server running on http://0.0.0.0:5000
MongoDB connected successfully
```

**Terminal 2 - Start Frontend Development Server**
```bash
cd frontend
npm run dev
```

Expected output:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  press h to show help
```

### Step 7: Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

---

## 🔧 Troubleshooting

### MongoDB Connection Error
**Error**: `MongooseError: Cannot connect to MongoDB`

**Solution**:
```bash
# Check if MongoDB is running
ps aux | grep mongod

# If not running, start it
nohup mongod --logpath ~/mongod-logs/mongod.log > /dev/null 2>&1 &

# Check MongoDB logs
tail -f ~/mongod-logs/mongod.log
```

### Port Already in Use
**Error**: `Error: listen EADDRINUSE: address already in use :::5000`

**Solution**:
```bash
# Kill process using port 5000
lsof -ti:5000 | xargs kill -9

# Or change port in backend/server.js
```

### Frontend Cannot Connect to Backend
**Error**: `CORS error` or `Cannot GET /api/...`

**Solution**:
1. Ensure backend is running on port 5000
2. Check `VITE_API_URL` in frontend/.env
3. Verify CORS is enabled in backend/server.js:
```javascript
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

### Dependencies Installation Failed
**Error**: `npm ERR! code ERESOLVE`

**Solution**:
```bash
# Clear npm cache
npm cache clean --force

# Install with legacy peer deps
npm install --legacy-peer-deps
```

### MongoDB Data Persistence
To ensure data persists between sessions:
```bash
# Create persistent data directory
mkdir -p ~/mongodb-data

# Start MongoDB with custom data path
mongod --dbpath ~/mongodb-data --logpath ~/mongod-logs/mongod.log
```

---

## 📱 User Flow

1. **Registration**: New users create an account with username, email, password, and role selection (USER/OWNER)
2. **Login**: Users authenticate with email and password, receiving a JWT token
3. **Browse Reviews**: Users view the homepage feed showing latest reviews in card format
4. **Explore Shops**: Users can browse all shops with average ratings and review counts
5. **View Shop Details**: Click on a shop to see all reviews and detailed information
6. **Write Review**: Users submit anonymous reviews with 1-5 star ratings and text content
7. **AI Processing**: The system automatically extracts shop names, detects duplicates, and creates/updates shop records
8. **Make Decisions**: Users use aggregated reviews to decide on part-time job opportunities

---

## 🤖 AI Shop Processing Features

### Automatic Shop Name Extraction
- NLP-based extraction of shop names from review text
- Handles various mention formats and contexts

### Duplicate Detection
- Levenshtein distance-based similarity matching
- Fuzzy matching for shop name variations
- Automatic merging of duplicate shop records

### Shop Classification
- Automatic category assignment based on review content
- Keywords-based categorization (café, restaurant, retail, etc.)

---

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Reviews
- `POST /api/reviews` - Create review (with AI shop processing)
- `GET /api/reviews` - Get all reviews (paginated)
- `GET /api/reviews/shop/:shopId` - Get reviews for specific shop
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

### Shops
- `GET /api/shops` - Get all shops (paginated)
- `GET /api/shops/:id` - Get shop details with reviews
- `GET /api/shops/search?q=keyword` - Search shops

---

## 🎯 Next Steps for Production

1. **Environment Configuration**: Update JWT_SECRET and MongoDB URI for production
2. **Database Backup**: Implement MongoDB backup strategy
3. **Error Logging**: Add comprehensive error logging and monitoring
4. **Rate Limiting**: Implement API rate limiting to prevent abuse
5. **Input Validation**: Add comprehensive input validation and sanitization
6. **Testing**: Add unit and integration tests
7. **Deployment**: Deploy to cloud platform (AWS, Heroku, DigitalOcean, etc.)
8. **SSL/TLS**: Enable HTTPS for production
9. **Analytics**: Add user analytics and review insights
10. **Moderation**: Implement review moderation system for inappropriate content

---

## 📝 License

This project is provided as-is for educational and development purposes.

---

## 👥 Support

For issues or questions, please refer to the troubleshooting section above or check the application logs:

```bash
# Backend logs
tail -f backend.log

# MongoDB logs
tail -f ~/mongod-logs/mongod.log
```

---

**Last Updated**: 2024
**Project Status**: MVP (Minimum Viable Product)