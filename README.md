# Nova Education

An online coaching platform for a tutoring centre in Bangladesh. Students find and enrol in courses, take practice tests, and follow their progress, while staff run classes from one dashboard.

## What it does

- **Visitors:** browse courses, read exam tips, take a free diagnostic test, and ask an AI adviser.
- **Students:** see courses and study materials, attendance, a study planner, and a discussion forum.
- **Parents:** follow a child's progress in a separate dashboard.
- **Teachers:** manage batches, materials, attendance, and AI-assisted question writing.
- **Admins and coordinators:** manage users, enrolments, batches, leads, and announcements. Admins also handle teacher payouts.

Checkout currently simulates payment. It isn't connected to a payment gateway.

## Built with

- **Frontend:** React 19, Vite, React Router
- **Backend:** Node.js, Express, MongoDB with Mongoose, JSON Web Tokens
- **Services:** Groq and Gemini for AI features, Cloudinary for uploads

## Run it locally

You need a current Node.js LTS release and a MongoDB database.

```bash
git clone https://github.com/saqlinehossain1/nova-education.git
cd nova-education

# Backend
cd server
npm install
cp .env.example .env     # then fill in the values
npm run dev

# Frontend, in a second terminal
cd client
npm install
npm run dev
```

## Project structure

```
client/    React app: public pages and the student, parent, and staff dashboards
server/    Express API: routes, controllers, models, and seed scripts
```

## Author

Designed and built by [Md Saqline Hossain](https://github.com/saqlinehossain1).
