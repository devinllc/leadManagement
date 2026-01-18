Lead Management PWA
Project Overview
We propose to develop a lightweight, production-ready Lead Management Progressive Web Application
(PWA) designed for small teams to efficiently manage and track sales leads.
The application will allow:
● Admin to upload leads in bulk via Excel
● Assign a fixed number of leads to users
● Users to update lead status and remarks
● Admin to monitor and manage all lead activities
Platforms Included
● Installable PWA (Mobile & Desktop)
● Admin Panel (Web – same PWA)
Core Use Cases
● Bulk lead upload via Excel
● Role-based access (Admin / User)
● Lead assignment & tracking
● Status & remarks updates
● Centralized admin monitoring
Feature Breakdown (Phase-wise)
Phase 1 – MVP (Go-Live Ready)
A) Admin Panel
Authentication & Access
● Admin login
● Secure role-based access
● Session management
Lead Upload
● Upload leads via Excel (.xls / .xlsx)
● Supported fields:
○ Name
○ Phone
○ Email (optional)
○ Source (optional)
● Bulk lead creation
Lead Assignment
● Assign X number of leads to a selected user
● Auto-distribution logic
● Re-assign leads if required
Lead Monitoring
● View all leads
● View lead status & user remarks
● Update any lead manually
● Track assigned vs unassigned leads
Basic Dashboard
● Total leads count
● Assigned leads count
● User-wise lead distribution
B) User Panel (Staff)
Authentication
● User login
● Restricted access (assigned leads only)
Lead Management
● View assigned leads
● Update lead status:
○ New
○ Follow-up
○ Converted
○ Lost
● Add / edit remarks or notes
Basic Dashboard
● My total leads
● My pending leads
User Flows
Lead Upload & Assignment Flow
Admin uploads Excel → Leads stored in system → Admin assigns X leads to user → User sees assigned leads
Lead Update Flow
User opens lead → Updates status & remarks → Admin can view and update anytime
Tech Stack
Frontend & Backend
● Next.js (Full Stack – App Router)
● JavaScript
● Tailwind CSS
Authentication
● JWT-based authentication
● Role-based middleware
Excel Processing
● xlsx npm package
● Server-side validation
Database
● MongoDB Atlas (Free Tier)
Hosting
● Vercel (App + APIs)
● MongoDB Atlas
Estimated Timeline
Phase Duration
Requirement Finalization Day 1
Authentication & Roles Day 1–2
Excel Upload & DB Setup Day 2–3
Lead Assignment Logic Day 3–4
User Lead Management Day 4–5
Admin Monitoring Day 5–6
PWA Setup & Deployment Day 7
Total Duration: ~ 7 Working Days
Notes
● Hosting and database costs are covered under free tiers(excluded).
● Any features beyond the defined scope will be charged separately.
● UI/UX will be basic and functional (no custom design included).
● Payment terms and milestones to be discussed separately.




Server is running at: http://localhost:3000

Login Credentials:

Email: admin@leadmanagement.com
Password: admin123
Test Flow:

Visit http://localhost:3000 → redirects to /login
Login with adm