# FINWISE AI — Project explanation and Income vs Expenses logic

## A. What the application does

FinWise AI combines:
1. Personal finance tracking — add income and expenses, assign categories and dates, and review cash flow.
2. Budget and savings — define a monthly category limit and compare it with recorded expenses.
3. Trading journal — manually record stock symbol, buy/sell side, quantity, entry/exit price, charges and notes.
4. Portfolio analytics — calculate values from user-entered trade and holding data.
5. AI assistant — answer questions and summarise patterns from the user's own saved records.
6. Reports — show monthly totals, category breakdowns and trends.

The proposal's scope is a tracking and analysis prototype. It does not execute real stock orders, connect to a broker, guarantee predictions or provide regulated financial advice.

## B. Income vs Expenses — detailed explanation

Income is money received, such as salary or freelance income.
Expenses are money spent, such as groceries, electricity, transport or shopping.

For the selected period:

```js
const income = transactions
  .filter((item) => item.type === "income")
  .reduce((total, item) => total + Number(item.amount), 0);

const expenses = transactions
  .filter((item) => item.type === "expense")
  .reduce((total, item) => total + Number(item.amount), 0);

const netCashFlow = income - expenses;
const savingsRate = income > 0 ? (netCashFlow / income) * 100 : 0;
```

Example from the proposal:
- Income = ₹75,000
- Expenses = ₹42,500
- Net savings / net cash flow = ₹32,500
- Savings rate = ₹32,500 / ₹75,000 × 100 = 43.33%

The chart uses two series:
- `income`: total income for a calendar month.
- `expenses`: total expenses for that calendar month.

The React component uses Recharts `BarChart`, `Bar`, `XAxis`, `YAxis`, `Tooltip` and `ResponsiveContainer`. When a new transaction is saved, React state changes, the monthly chart data is recalculated, and the chart re-renders.

Important: the PDF's ₹75,000 income, ₹42,500 expenses and ₹32,500 savings are illustrative sample figures. Real totals must come from transactions the user enters.

## C. Where the implementation is

### Web frontend
- `web/src/App.jsx`: sidebar navigation, dashboard cards, Income vs Expenses chart, transaction list, finance budget cards, trading journal, AI chat UI, reports and settings.
- `web/src/styles.css`: responsive desktop and mobile-web layout.
- `web/src/services/api.js`: reusable authenticated API helper for connecting to Express endpoints.

The frontend currently starts in local demo mode and saves transaction entries in browser `localStorage`, so you can open the UI without configuring MongoDB. The backend API is supplied separately as the next integration layer.

### Backend
- `backend/src/models/Transaction.js`: stores income/expense records.
- `backend/src/routes/transactions.js`: create, list, edit and delete transaction APIs.
- `backend/src/routes/summary.js`: calculates current-month income, expenses, savings and trading totals.
- `backend/src/models/Budget.js` and `routes/budgets.js`: category budget and remaining amount.
- `backend/src/models/Trade.js` and `routes/trades.js`: manual trading journal.
- `backend/src/routes/auth.js`: register/login with bcrypt password hashing and JWT.
- `backend/src/routes/ai.js`: safe starter response based on the user's saved transaction totals. This is a deterministic starter, not a connected external LLM.

### Mobile app
- `mobile/App.js`: Expo React Native starter with Overview, Finance, Trading and AI tabs.
- It currently uses local in-memory sample records so the mobile layout can be previewed quickly. The backend URL is prepared in `.env.example`; authenticated API integration is a subsequent development step.

## D. API routes included

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/transactions` | List user's transactions |
| POST | `/api/transactions` | Add transaction |
| PUT | `/api/transactions/:id` | Edit transaction |
| DELETE | `/api/transactions/:id` | Delete transaction |
| GET | `/api/budgets` | Get budgets and spending |
| POST | `/api/budgets` | Create/update category budget |
| GET | `/api/trades` | List trading journal entries |
| POST | `/api/trades` | Add trade |
| DELETE | `/api/trades/:id` | Delete trade |
| GET | `/api/summary` | Monthly finance and trade summary |
| POST | `/api/ai/ask` | Get starter financial summary |

All finance, budget, trade and AI routes require `Authorization: Bearer <JWT>`.

## E. Trainer explanation

“My project is FinWise AI, an AI-Based Personal Finance Tracker and Smart Trading Management System. Users can record income and expenses, set category-wise budgets, monitor savings, maintain a manual trading journal and review portfolio performance. The Financial Overview compares income and expenses using monthly chart data. The backend uses Node.js and Express to validate and process requests, MongoDB stores user-specific records, and the frontend uses React and Recharts. The mobile starter is built using Expo React Native. The first version is for tracking and analysis only; it does not place stock-market orders or provide investment advice.”
