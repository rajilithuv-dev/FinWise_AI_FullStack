FinWise AI — AI-Powered Personal Finance Tracker & Trading Management

1. Project Overview

FinWise AI is a full-stack, AI-powered personal finance tracking and trading management application designed to help users manage their income, expenses, budgets, investments, and trading activities from a single platform.

The project provides:

- A responsive Web Application.
- An Android/iOS Mobile Application.
- A secure Backend API.
- AI-powered financial assistance and expense analysis.
- Dashboard and financial reporting.

Project Domain: Finance
Project Type: Full-Stack Web + Mobile Application
Project Name: FinWise AI

2. Project Objectives

The main objectives of FinWise AI are:

1. Track personal income and expenses.
2. Monitor monthly cash flow and savings.
3. Manage budgets by expense category.
4. Record and monitor stock trading activities.
5. Provide AI-based financial insights.
6. Generate financial summaries and reports.
7. Support secure multi-user access.
8. Provide a consistent experience across Web and Mobile.

3. Technology Stack

Layer| Technologies
Web Frontend| React.js, Vite, JavaScript
Mobile Frontend| React Native, Expo SDK 52
Backend| Node.js, Express.js
Database| MongoDB
Authentication| Supabase Authentication
AI Integration| Gemini API
API Communication| REST APIs
Mobile Secure Storage| Expo SecureStore
Android Build| Expo Application Services (EAS)
Version Control| Git and GitHub
Backend Deployment| Render

4. Project Architecture

The application is organized into three major components:

Web Application

- Responsive React-based user interface.
- Dashboard and financial overview.
- Personal finance management.
- Trading management.
- Budget management.
- AI Assistant.
- Reports and Settings.

Mobile Application

- Android/iOS application using React Native and Expo.
- Login and authentication.
- Overview dashboard.
- Income and expense management.
- Trading Hub.
- Budget management.
- AI Assistant.
- Reports and Settings.
- Secure session storage.

Backend Application

- Express.js REST API.
- MongoDB data management.
- Authentication and authorization.
- Transaction APIs.
- Trading APIs.
- Budget APIs.
- AI Assistant API.
- User and admin-related functionality.

5. Features Implemented

5.1 Authentication and User Management

- User login and logout.
- Supabase authentication integration.
- Google OAuth integration on the Web application.
- Secure session handling.
- Mobile session storage using Expo SecureStore.
- Role-based admin functionality implemented in the application.

5.2 Dashboard / Overview

- Net Cash Flow.
- Total Income.
- Total Expenses.
- Invested Value.
- Total transaction count.
- Recorded trades count.
- Savings rate.
- Recent transaction details.

5.3 My Finance — Transaction Management

- Add income transactions.
- Add expense transactions.
- Enter transaction title, category, amount, and date.
- Save transaction records through the Backend API.
- View recorded transactions.
- Display recent financial activities.

5.4 Trading Hub

- Record stock trading activities.
- Enter stock symbol.
- Select Buy or Sell.
- Enter quantity and entry price.
- Save and view recorded trades.
- Display invested value in the dashboard.

5.5 Budget Management

- Create budgets by category.
- Set budget limits.
- Save and view budget records.
- Organize spending based on categories.

5.6 AI Financial Assistant

- Integrated Gemini-powered AI assistance.
- Ask questions about recorded financial information.
- Analyze monthly expenses.
- Identify high-spending categories.
- Get suggestions to reduce expenses.
- Receive practical savings recommendations.

Example AI Test Question:

"Analyze my monthly expenses and identify which category has the highest spending. Suggest 3 practical ways to reduce my expenses and improve my savings."

5.7 Reports

- Financial reporting section.
- Financial summaries and spending information.
- Reports section available in the Web and Mobile navigation.

5.8 Admin Functionality

- Admin role detection.
- Admin-related user management functionality.
- Admin users listing functionality in the application.

6. Mobile Application Development

The existing FinWise AI Web application was extended with a separate mobile application.

Mobile Technology: React Native + Expo SDK 52

Mobile application development activities:

1. Created and configured the mobile application inside the "mobile/" folder.
2. Integrated Supabase authentication.
3. Implemented login and logout.
4. Configured secure session storage using Expo SecureStore.
5. Connected the mobile application to the deployed Backend API.
6. Implemented the Overview Dashboard.
7. Integrated My Finance transaction management.
8. Integrated Trading Hub.
9. Integrated Budget management.
10. Integrated AI Assistant.
11. Added Reports and Settings navigation.
12. Tested mobile application workflows on an Android device.
13. Improved the mobile header and refresh button layout.
14. Verified transaction, trade, budget, and AI Assistant functionality.

7. Android APK Build Process

The Android application was packaged using Expo Application Services (EAS).

Build Configuration

- Build Platform: Android
- Build Type: APK
- Expo SDK: 52.0.0
- Build Profile: Preview
- Version: 1.0.0
- Build Number: 1

APK Generation Steps

Step 1: Open the Mobile Project

Open the project terminal and navigate to the mobile folder:

cd mobile

Step 2: Install Project Dependencies

npm install

Step 3: Install or Run EAS CLI

npx eas-cli --version

Step 4: Configure EAS

npx eas-cli login

npx eas-cli build:configure

Step 5: Generate Android APK

npx eas-cli build --platform android --profile preview

Step 6: Download the APK

After the build succeeds:

1. Open the Expo EAS build page.
2. Select the successful Android build.
3. Download the generated APK.
4. Install the APK on an Android device.
5. Test login, dashboard, transactions, budgets, trading, and AI Assistant.

Build Result: Android APK generated successfully using EAS Build.

Distribution: The APK was downloaded and shared with the project lead for testing.

8. Testing and Verification

The following application workflows were tested on the Android mobile application.

Test Scenario| Expected Result| Status
User Login| User successfully logs in| Passed
User Logout| User returns to Login screen| Passed
Dashboard| Financial data displayed| Passed
Add Transaction| Transaction saved successfully| Passed
View Transactions| Saved transactions displayed| Passed
Add Budget| Budget saved successfully| Passed
AI Assistant| AI responds to questions| Passed
AI Expense Analysis| AI provides expense analysis| Passed
Add Trade| Trading record saved| Passed
Dashboard Refresh| Updated financial data displayed| Passed
APK Build| Android APK generated| Passed

9. Deployment and Version Control

Backend Deployment

- Backend API deployed using Render.
- Mobile application configured to communicate with the deployed Backend API.
- Backend service startup verified through Render application logs.

GitHub Repository

Repository: "FinWise AI — Web + Mobile" (https://github.com/rajilithuv-dev/FinWise_AI_FullStack)

Branch: "main"

Version control activities:

- Updated existing project files.
- Added mobile application configuration.
- Added Expo and EAS build configuration.
- Updated project documentation.
- Committed the latest Web, Backend, and Mobile changes.
- Pushed the latest updates to GitHub.

Latest update commit message:

"Update FinWise AI mobile app and project"

10. Project Folder Structure

FinWise_AI_FullStack/
│
├── backend/
│   ├── src/
│   │   ├── server.js
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── models/
│   │   └── middleware/
│   │
│   └── .env.example
│
├── web/
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/
│   ├── package.json
│   └── .env.example
│
├── mobile/
│   ├── App.tsx
│   ├── app.json
│   ├── eas.json
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── docs/
│   └── PROJECT_GUIDE.md
│
├── .gitignore
├── README.md
├── package.json
└── package-lock.json

11. Environment Configuration and Security

The project uses environment variables to manage sensitive configuration.

- Backend environment variables are maintained in "backend/.env".
- Web environment variables are maintained in "web/.env".
- Mobile environment variables are maintained in "mobile/.env".
- Environment example files are provided for setup reference.
- API keys and private credentials must not be committed to GitHub.
- Supabase service-role credentials must remain on the backend.
- Authentication sessions must be handled securely.

Important: Never publish actual ".env" files, private API keys, database credentials, or service account JSON files in the public repository.

12. Future Enhancements

Potential future improvements include:

- Advanced AI-based budget recommendations.
- Category-wise spending charts.
- Improved financial forecasting.
- More detailed trading performance analytics.
- Push notification enhancements.
- Advanced admin dashboard.
- Automated financial report generation.
- Improved mobile application experience.

13. Project Outcome

FinWise AI has been developed as a multi-platform personal finance and trading management solution.

The project currently includes:

- A responsive Web application.
- An Android-compatible mobile application.
- Backend API integration.
- Database connectivity.
- Authentication and session management.
- AI-powered financial assistance.
- Transaction, budget, and trading workflows.
- Successful Android APK generation.
- GitHub version control and project documentation.

The mobile application was tested on an Android device, and the generated APK was shared with the project lead.

---

Project: FinWise AI
Category: AI-Based Personal Finance and Trading Management
Platform: Web + Android Mobile
Repository: https://github.com/rajilithuv-dev/FinWise_AI_FullStack
Branch: main
Status: Web and Mobile Development Completed — Further Enhancements Planned.
