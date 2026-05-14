# Library Management System Frontend

A professional library management frontend built with Next.js, React, Tailwind CSS, Axios, React Icons, and Context API.

## Features

- Responsive layout
- Sidebar navigation
- Top navbar
- Dashboard cards
- Search filters
- Dark/Light mode
- Toast notifications
- Loading animations
- Reusable UI components
- Protected frontend routes
- Dummy static data for UI state

## Pages

- Home
- Dashboard
- Login
- Signup
- Books Management
- Add Book
- Edit Book
- Members
- Issue Book
- Return Book
- Attendance
- Fine & Payment
- Reports
- Profile
- Settings
- 404

## Setup

1. Install dependencies:

```bash
npm install
pip install -r backend/requirements.txt
```

2. Run the backend API in one terminal:

```bash
npm run backend
```

The API runs on `http://127.0.0.1:5000`.

3. Run the frontend in another terminal:

```bash
npm run dev
```

4. Open http://localhost:3000

## Environment

Copy the `.env.example` file to `.env.local` and keep `NEXT_PUBLIC_API_URL=http://127.0.0.1:5000` for local development. If add/update/delete actions stop working, first check `http://127.0.0.1:5000/health` in the browser.

## Database

The backend stores project data in `backend/data/lms_database.json`. This keeps users, members, books, and attendance records persistent across backend restarts without needing an external database server.

## Attendance Portal

Open `/members` to add a member/student. Then open `/attendance` to mark the member Present or Absent for a selected date. The portal automatically calculates total days, present days, absent days, and attendance percentage for each member.
