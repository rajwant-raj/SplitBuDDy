# SplitBuddy — Full-Stack Roommate Expense Splitter

A full-stack college mini-project built with **React, HTML, CSS, JavaScript, Node.js, Express, and MongoDB**. Includes a Stitch-designed light-mode **Landing Page** with space selection (Hostel Room, Shared Apartment / Flat, College Trip) that redirects straight into the **SplitBuddy Expense Overview Dashboard**.

## Project Structure

```
splitbuddy-fullstack/
├── backend/
│   ├── models/
│   │   ├── Expense.js
│   │   └── Roommate.js
│   ├── tests/
│   │   └── runTests.js
│   ├── utils/
│   │   └── balanceCalculator.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.css
    │   ├── App.jsx
    │   └── index.js
    └── package.json
```

## How to Run Locally

### 1. Start MongoDB
Make sure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or set a MongoDB Atlas connection string in `backend/.env`).

### 2. Start the Backend API
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
The Express API runs at `http://localhost:5000`.

### 3. Run Backend Unit Tests
```bash
cd backend
npm test
```

### 4. Start the React Frontend
```bash
cd frontend
npm install
npm start
```
Open `http://localhost:3000` in your browser. Choose a space on the Landing Page to launch its expense dashboard!
