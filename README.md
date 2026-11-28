# Web-Based Placement Training and Tracking System

A full-stack college placement portal with three role-based portals: Student, Admin (placement coordinator), and HR (recruiter).

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide icons
- **Backend:** Node.js, Express, MongoDB with Mongoose, JWT in HTTP-only cookies, bcrypt
- **Database:** MongoDB (local `mongodb://127.0.0.1:27017/placement_portal`)

## Features

- **Student:** dashboard (profile completion, attendance, aptitude scores, drives, announcements), editable profile, photo and PDF resume upload, placement drives with eligibility check and apply
- **Admin:** dashboard, student management (add, edit, delete), companies, placement drives, announcements, training programs, attendance (sessions and percentages), aptitude tests and ranks, reports
- **HR:** company dashboard, applicant list with status changes, interview rounds with results, offer details, student database with filters

## Setup

Requirements: Node.js 20.19+ or 22.12+, MongoDB running locally.

### 1. Backend

```powershell
cd backend
npm install