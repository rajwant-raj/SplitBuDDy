# SplitBuddy — Roommate Expense Splitter

**Split expenses. Track payments. Keep things fair.**

SplitBuddy is a full-stack MERN web application built to help college roommates, flatmates, and travel groups track shared expenses in INR (₹), calculate net balances automatically, and settle up with the minimum number of transfers.

**Live Application:** [splitbuddy-frontend-vvaj.onrender.com](https://splitbuddy-frontend-vvaj.onrender.com/)  
**API Health Check:** [splitbuddy-backend-jkon.onrender.com/api/health](https://splitbuddy-backend-jkon.onrender.com/api/health)  
**Repository:** [github.com/rajwant-raj/SplitBuDDy](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Frajwant-raj%2FSplitBuDDy)

## Key Features

* **Multi-Space Landing Page:** Choose between **Hostel Room**, **Shared Apartment / Flat**, and **College Trip / Group Outing** to launch a dedicated expense workspace.
* **Roommate Management:** Quickly add and remove roommates per space with automatic avatar initials.
* **Smart Expense Splitting:** Log expenses in INR (₹) with custom categories (`Rent`, `Groceries`, `Utilities`, `Internet`, `Household`, `Other`) and select exactly which roommates share each bill.
* **Live Net Balance Calculation:** Automatically computes each person's total paid, total share, and net position (**Is Owed**, **Owes**, or **Settled**).
* **Simplified "Who Owes Whom" & One-Click Settle Up:** Minimizes the number of payback transfers and records settlements without inflating total group spend or category totals.
* **Spending by Category & Filterable History:** Visual category breakdown bars paired with a searchable, filterable expense ledger and one-click delete.
* **Full-Stack Persistence & Unit Tests:** Backed by MongoDB Atlas via Mongoose schemas, with automated Node.js unit tests verifying balance and settlement math.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js, HTML5, CSS3, JavaScript (ES6+), Lucide Icons |
| **Backend** | Node.js, Express.js, REST API, CORS, dotenv |
| **Database** | MongoDB Atlas, Mongoose ODM |
| **Testing** | Node.js built-in `assert` unit test suite |
| **Deployment** | Render (Static Site + Web Service) |
| **Version Control** | Git & GitHub |

## Project Structure

```text
SplitBuDDy/
├── backend/
│   ├── models/
│   │   ├── Expense.js            # Expense & settlement schema (scoped by space)
│   │   └── Roommate.js           # Roommate schema (unique per space)
│   ├── utils/
│   │   └── balanceCalculator.js  # Net balance, category breakdown & settlement solver
│   ├── tests/
│   │   └── runTests.js           # Unit tests for balance & settlement logic
│   ├── server.js                 # Express server & REST API routes
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.jsx               # Landing page + Dashboard workspace
│   │   ├── App.css               # Global styles & typography
│   │   └── index.js
│   └── package.json
├── .gitignore
└── README.md
```

## Getting Started (Run Locally)

### Prerequisites

* **Node.js** (v18 or higher)
* **Git**
* **MongoDB Atlas** account (or a local MongoDB instance)

### 1. Clone the Repository

```bash
git clone https://github.com/rajwant-raj/SplitBuDDy.git
cd SplitBuDDy
```

### 2. Configure & Start the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` (never commit this file to GitHub):

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Run the backend unit tests and start the server:

```bash
npm test
npm run dev
```

The API will be available at `http://localhost:5000`. Verify it is running at `http://localhost:5000/api/health`.

### 3. Configure & Start the Frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm start
```

By default, the frontend connects to `http://localhost:5000/api` (`process.env.REACT_APP_API_URL || 'http://localhost:5000/api'`). Open `http://localhost:3000` in your browser to use SplitBuddy locally.

## Build for Production

Generate an optimized production bundle for the React frontend:

```bash
cd frontend
npm install
npm run build
```

Production assets are output to `frontend/build/`. Start the backend in production mode with:

```bash
cd backend
npm install
npm start
```

## REST API Reference

**Local Base URL:** `http://localhost:5000/api`  
**Production Base URL:** `https://splitbuddy-backend-jkon.onrender.com/api`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Verify API server status |
| `GET` | `/api/roommates?space=hostel` | List roommates for a space (`hostel`, `apartment`, `trip`) |
| `POST` | `/api/roommates` | Add a new roommate |
| `DELETE` | `/api/roommates/:id` | Remove a roommate by ID |
| `GET` | `/api/expenses?space=hostel` | Fetch expenses, roommates, balances, and simplified settlements |
| `POST` | `/api/expenses` | Record a shared expense or a settlement entry |
| `DELETE` | `/api/expenses/:id` | Delete an expense or settlement by ID |

## Deployment Architecture

SplitBuddy is deployed on **Render** with **MongoDB Atlas** for cloud persistence.

| Component | Platform | Live Endpoint |
| :--- | :--- | :--- |
| **Frontend** | Render Static Site | [https://splitbuddy-frontend-vvaj.onrender.com/](https://splitbuddy-frontend-vvaj.onrender.com/) |
| **Backend API** | Render Web Service | [https://splitbuddy-backend-jkon.onrender.com/api/health](https://splitbuddy-backend-jkon.onrender.com/api/health) |
| **Database** | MongoDB Atlas | Managed cloud cluster |

> **Note:** On Render's free tier, the backend service may sleep after inactivity and take a few seconds to wake up on the first request.

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Port the Express server listens on | `5000` |
| `MONGODB_URI` | MongoDB Atlas or local connection string | `mongodb+srv://user:pass@cluster.mongodb.net/splitbuddy` |

### Frontend (`frontend/.env`)

| Variable | Description | Production Value |
| :--- | :--- | :--- |
| `REACT_APP_API_URL` | Base URL for backend API requests | `https://splitbuddy-backend-jkon.onrender.com/api` |

## Roadmap & Future Improvements

* **User Authentication:** JWT-based login and invite links for private rooms.
* **Edit Expenses & Roommates:** Inline editing for existing bills and roommate names.
* **Unequal & Percentage Splits:** Support exact amounts or custom percentages per roommate.
* **Export Reports:** Download monthly settlement summaries as PDF or CSV.
* **UPI Quick-Pay Links:** Generate one-tap UPI payment links next to each settlement row.

## Author

**Rajwant Raj**  
B.Tech — Computer Science and Engineering  
GitHub: [@rajwant-raj](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Frajwant-raj)

If you found SplitBuddy helpful, consider giving the repository a star on GitHub!
