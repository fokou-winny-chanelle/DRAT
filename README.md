# DRAT Stock Management System

Enterprise-grade stock management system for Daddy Raph Arts Technologies.

## Architecture
- **Backend**: Laravel 10 (API)
- **Frontend**: Next.js (React + TypeScript + Tailwind)
- **Database**: MySQL

## Modules
1. Product & Service Management
2. Stock Management (Multi-location)
3. Procurement (Suppliers & POs)
4. Sales & POS
5. Transfers
6. Production Requests
7. Reporting

## Setup
1. Clone repository
2. Backend: `composer install`, `cp .env.example .env`, `php artisan key:generate`, `php artisan migrate`
3. Frontend: `npm install`, `npm run dev`
