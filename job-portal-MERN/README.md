Table of Contents

About

Tech Stack

Features

Folder Structure

Prerequisites

Environment Variables

Installation

Run (Dev & Prod)

API Endpoints (Detailed)

Auth

Users

Jobs

Applications

Admin

Search / Filters / Pagination

Database Models (Mongoose Examples)

File Uploads

Security & Best Practices

Testing

Deployment

Contributing

License & Contact

About

This backend provides core server functionality for a job marketplace:

Employers post jobs

Applicants browse & apply with resume links

Authentication/authorization (JWT)

Admin can moderate jobs/users

Search, filters (location, salary, job type), pagination

Tech Stack

Node.js (LTS)

Express.js

MongoDB (Mongoose)

JWT for auth

bcrypt for password hashing

Multer/Cloudinary or S3 for file uploads (recommended to store resume on external storage)

dotenv for config

Features

Register / Login (roles: applicant, employer, admin)

Employer: create/update/delete jobs

Applicant: view jobs, apply to job (submit resume URL + cover letter)

Application status updates (applied / shortlisted / rejected / hired)

Job search + filters + sort + pagination

Admin endpoints (manage users & jobs)

Rate-limiting, input validation (recommended)

Folder Structure (recommended)
job-portal-backend/
├── controllers/
├── models/
├── routes/
├── middleware/
├── utils/
├── uploads/         # if storing locally (not recommended for prod)
├── server.js
├── package.json
├── .env.example
└── README.md

Prerequisites

Node.js v16+

MongoDB (local or Atlas)

Git (optional)

Cloudinary/AWS S3 account (optional for resume uploads)

Environment Variables (.env)

Create .env in project root:

PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/job-portal?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=10

# Optional file storage (Cloudinary)
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...


Do not commit .env. Add .env to .gitignore.

Installation
# clone
git clone https://github.com/<your-username>/job-portal-backend.git
cd job-portal-backend

# install
npm install

# local dev (nodemon)
npm run dev


package.json scripts suggestion:

"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js",
  "lint": "eslint .",
  "test": "jest"
}

Run (Dev & Prod)

Dev

npm run dev


Prod

npm start
# or use PM2
pm2 start server.js --name job-portal

API Endpoints (Detailed)

Base URL: http://localhost:5000/api

Auth
POST /api/auth/register

Register a user (applicant or employer).

Request body:

{
  "name": "Raj",
  "email": "raj@example.com",
  "password": "strongpassword",
  "role": "applicant"   // or "employer"
}


Response (201):

{
  "message": "User registered",
  "user": { "id":"...", "name":"Raj", "email":"raj@example.com", "role":"applicant" }
}

POST /api/auth/login

Login and receive JWT.

Request:

{ "email": "raj@example.com", "password": "strongpassword" }


Response:

{
  "token": "Bearer <jwt>",
  "user": { "id":"...", "name":"Raj", "role":"applicant" }
}

Users

Protected routes require header: Authorization: Bearer <token>

GET /api/users/me

Get current user profile.

PUT /api/users/me

Update profile (name, headline, avatarUrl, bio).

Body example:

{ "name": "New Name", "headline": "Full Stack Dev" }

GET /api/users/:id

Get public profile of a user (employer profile when viewing jobs).

Jobs
POST /api/jobs (Employer only)

Create a job.

Body:

{
  "title": "Backend Developer",
  "company": "Acme Ltd",
  "location": "Bangalore, India",
  "type": "Full-time",        // Full-time / Part-time / Contract
  "experience": "2-5 years",
  "salary": { "min": 40000, "max": 70000, "currency": "INR" },
  "description": "Job description here",
  "skills": ["nodejs", "express", "mongodb"],
  "applyUrl": "",             // optional external link
  "lastDate": "2025-12-31"
}


Response (201): created job object.

GET /api/jobs

List jobs (supports query params):

?page=1&limit=10

?sort=postedAt or ?sort=salary.desc

?location=Bangalore

?type=Full-time

?q=backend (search term)

?skills=nodejs,express

Response includes pagination meta:

{
  "jobs": [ ... ],
  "page": 1,
  "limit": 10,
  "totalPages": 5,
  "totalJobs": 45
}

GET /api/jobs/:id

Get single job details.

PUT /api/jobs/:id (Employer only — owner)

Update job.

DELETE /api/jobs/:id (Employer only — owner)

Delete job.

Applications
POST /api/jobs/:jobId/apply (Applicant only)

Apply to a job. Prefer sending a resume URL (uploaded to Cloudinary/S3) or resumeFile via form-data.

Content-Type: multipart/form-data or JSON body:

{
  "coverLetter": "I am a strong match for this role",
  "resumeUrl": "https://res.cloudinary.com/.../resume.pdf"
}


Response:

{ "message": "Application submitted", "application": { "id": "...", "status": "applied" } }

GET /api/jobs/:jobId/applications (Employer only — job owner)

List applicants for a job.

PUT /api/applications/:id/status (Employer only)

Update application status.
Body:

{ "status": "shortlisted" }   // shortlisted / rejected / hired

GET /api/users/me/applications (Applicant)

View all applications by the applicant.

Admin

(Admin role required)

GET /api/admin/users — list users

DELETE /api/admin/users/:id — delete user

GET /api/admin/jobs — list jobs

DELETE /api/admin/jobs/:id — remove job (force)

Search / Filters / Pagination

Use text indexes on title, company, description, skills.

Example: /api/jobs?q=mern&location=Remote&type=Contract&page=2&limit=20&sort=salary.desc

Database Models (Mongoose examples)
User
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['applicant','employer','admin'], default: 'applicant' },
  headline: { type: String },
  bio: { type: String },
  avatarUrl: { type: String },
}, { timestamps: true });

Job
const jobSchema = new mongoose.Schema({
  employerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: String,
  company: String,
  location: String,
  type: String,
  experience: String,
  salary: {
    min: Number,
    max: Number,
    currency: String
  },
  description: String,
  skills: [String],
  applyUrl: String,
  lastDate: Date,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

jobSchema.index({ title: 'text', company: 'text', description: 'text', skills: 'text' });

Application
const applicationSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  applicantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resumeUrl: { type: String, required: true },
  coverLetter: String,
  status: { type: String, enum: ['applied','shortlisted','rejected','hired'], default: 'applied' }
}, { timestamps: true });

File Uploads

Prefer storing resumes in Cloudinary / S3 and save returned URL in DB.

If you must store locally, use multer and store in /uploads, but not recommended for production.

Example (multer + cloudinary): accept resume file in form-data, upload to cloud, store URL.

Security & Best Practices

Hash passwords with bcrypt (use salt rounds from env).

Use JWT for protected routes; validate token middleware.

Validate request bodies (use Joi or express-validator).

Rate-limit auth endpoints to prevent brute force.

Sanitize inputs (prevent NoSQL injection).

Use HTTPS in production. Set secure cookie flags if cookies used.

Add .env to .gitignore.

Do not commit node_modules or large binaries. Add uploads/ or *.pdf to .gitignore if using local uploads.

Recommended .gitignore:

node_modules/
.env
uploads/
.DS_Store
npm-debug.log

Testing

Use Jest + Supertest for route/unit tests.

Example test: auth flow, job creation (authorized), application submission.

Deployment

Use MongoDB Atlas for production DB.

Hosts: Heroku, Render, DigitalOcean App Platform, AWS Elastic Beanstalk, or Docker on a VM.

Provide env variables via host dashboard.

If using file uploads, configure Cloudinary/S3 credentials on host.

Contributing

Fork repo

Create branch feat/your-feature

Commit with clear messages

Open PR and describe changes

Follow eslint/prettier rules.

License & Contact

License: MIT

Maintainer: Your Name — your.email@example.com

Repo: https://github.com/<your-username>/job-portal-backend