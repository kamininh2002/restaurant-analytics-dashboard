# 📊 RestaurantIQ - Analytics & Operations Platform

RestaurantIQ is a full-stack operational analytics platform built to provide actionable insights for restaurant management. It processes raw transaction data to visualize revenue trends, order volume, and peak operational hours across multiple locations.

---

## 🏗️ System Overview

The application follows a decoupled architecture to ensure performance and scalability:

* **API Backend:** Laravel 11 (Handling data aggregation and JSON responses)
* **Frontend UI:** React 18 + Vite (Responsive SPA with Recharts visualization)
* **Database:** MySQL (Configured for Port **3307**)
* **Design:** Modern Dark-Slate Theme powered by Tailwind CSS

---

## 🛠️ Complete Setup & Execution Guide

Follow these steps to initialize the database and run both the backend and frontend environments.

### 1. Database Configuration

1. Open your **XAMPP Control Panel**.
2. Ensure **MySQL** is running on port **3307**.
3. Open **phpMyAdmin** and create a new database named: `restaurant_dashboard`.

### 2. Backend Installation (Laravel API)

Open your terminal in the root `restaurant-dashboard` folder:

1. **Install Dependencies:**
```bash
composer install

```


2. **Environment Setup:**
* Duplicate the template: `cp .env.example .env`
* Open `.env` and update these specific lines for your port:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3307
DB_DATABASE=restaurant_dashboard
DB_USERNAME=root
DB_PASSWORD=

```




3. **Initialize Application:**
```bash
php artisan key:generate

```


4. **Migrate & Seed Database:**
*This command creates tables and populates them using your `restaurants.json` and `orders.json` files.*
```bash
php artisan migrate:fresh --seed

```


5. **Run API Server:**
```bash
php artisan serve

```


*Keep this terminal open. The API will be live at [http://127.0.0.1:8000](https://www.google.com/search?q=http://127.0.0.1:8000).*

### 3. Frontend Installation (React UI)

Open a **second** terminal window and navigate to the frontend folder:

1. **Navigate to Directory:**
```bash
cd react-dashboard

```


2. **Install Node Packages:**
```bash
npm install

```


3. **Start Development Server:**
```bash
npm run dev

```


4. **Access the Platform:**
Open your browser to **http://localhost:5173**.

---

## 🔍 Key Operational Features

* **Global Filters:** Slice data by Date Range, Restaurant Location, Order Value (Min/Max), and Time of Day (0-23).
* **Trend Analytics:** Interactive charts tracking daily revenue performance and order volume.
* **Order Registry:** A comprehensive table of all 200 orders with real-time client-side filtering.
* **Timezone Resilience:** Implemented raw string extraction (`substring(0,10)`) to ensure all 200 records are captured accurately regardless of browser timezone settings.
* **Performance Aggregation:** Heavy mathematical calculations (`SUM`, `AVG`) are performed in the MySQL layer to keep the user interface lightning-fast.

---

## 📄 Tech Stack Credits

* **Backend:** Laravel 11
* **Frontend:** React 18, Vite, Recharts, Lucide Icons
* **Styling:** Tailwind CSS

