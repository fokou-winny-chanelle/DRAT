# Setup Guide

## Prerequisites

- PHP 8.2+
- Composer
- Node.js 18+
- MySQL 8.0+

## 1. Backend Setup (Laravel)

1. Navigate to `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   composer install
   ```
3. Configure Environment:
   ```bash
   cp .env.example .env
   # Update DB_DATABASE, DB_USERNAME, DB_PASSWORD in .env
   ```
4. Generate Key:
   ```bash
   php artisan key:generate
   ```
5. Run Migrations & Seeders:
   ```bash
   php artisan migrate --seed
   ```
6. Serve API:
   ```bash
   php artisan serve
   ```
   (Runs on http://localhost:8000)

## 2. Frontend Setup (Next.js)

1. Navigate to `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Environment:
   Create `.env.local` based on `.env.example` (or `example.env` if provided).
   Ensure `NEXT_PUBLIC_API_URL=http://localhost:8000/api`.
4. Run Development Server:
   ```bash
   npm run dev
   ```
   (Runs on http://localhost:3000)

## 3. Usage

1. Open http://localhost:3000 in your browser.
2. Login with `admin@drat.com` / `password`.
