# Event Ticket Booking System

Full-stack application for booking event tickets with role-based access, built with Node.js, Express, Sequelize (SQLite) and React.

## Features
- User registration & login with JWT authentication
- Browse and search upcoming events (by name, category, price)
- Book tickets with seat validation and business rules
- Cancel bookings (only owner, only before event starts)
- Admin panel to create, update, delete events and add seats

## Tech Stack
- Backend: Node.js, Express, Sequelize, SQLite, JWT, bcryptjs
- Frontend: React, React Router, Tailwind CSS, Vite
- Testing: Jest, Supertest

## Setup & Run

### Backend
npm install
npm run seed
npm start

Server runs on http://localhost:3000

### Frontend
cd client
npm install
npm run dev

App runs on http://localhost:5173

### Admin Login
Email: admin@test.com
Password: Admin123!

## Running Tests
npm test

## Business Rules Implemented
- Unique event code enforced
- Ticket count must be >= 1 and <= available seats
- Past events cannot be booked or cancelled
- Booking stores user, event, tickets, total price, timestamp and status
- Cancellation returns seats and marks booking cancelled (cannot cancel twice)

## My AI Usage

I used Qwen (AI assistant) as a collaborative tool during this assessment, following the company guidelines.

**Tools used:** Qwen AI chat assistant.

**How I used it:**
- I shared the assessment requirements with the AI and asked it to review my existing code structure for gaps against the business rules (for example, missing admin role field in the User model, and the cancel route path mismatch).
- I used the AI to debug a runtime issue where the cancel endpoint was returning 404. The AI traced the problem to the auth middleware import and route mounting in app.js.
- I asked the AI to generate the initial boilerplate for the AdminPanel component, then I manually adjusted the form fields and validation to match our Event model.
- The AI helped me write the test setup for booking.test.js (admin token creation, event seeding inside beforeAll).

**Reflection on workflow:**
The AI was extremely helpful for reviewing large amounts of code quickly and spotting inconsistencies between frontend and backend API paths. However, I did not blindly accept everything it suggested. For instance, the AI initially proposed moving files out of the src folder, which I rejected because it broke the existing require paths. I verified each suggestion by running the server and tests locally before committing. Overall, AI accelerated the debugging and boilerplate part, while I retained ownership of the architecture decisions, TDD flow, and business rule implementation.

## Screenshots

### Dashboard - Upcoming Events
![Dashboard](photo1.jpg)

### Booking Modal
![Booking Modal](photo2.jpg)

### My Bookings
![My Bookings](photo3.jpg)

### Admin Panel
![Admin Panel](photo4.jpg)
