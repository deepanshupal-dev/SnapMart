# 🛍️ SnapMart – Full Stack E-Commerce Application

SnapMart is a full-stack e-commerce web application built to provide a smooth and user-friendly online shopping experience. It includes product browsing, authentication, cart management, wishlist, checkout, order management, and an admin dashboard.

The project is built using React for the frontend, Django REST Framework for the backend, and PostgreSQL for database management.

## 🌐 Live Demo

- **Frontend:** https://snapmart-beta.vercel.app/
- **Backend API:** https://snapmart-api-idsa.onrender.com/
- **GitHub Repository:** https://github.com/deepanshupal-dev/SnapMart

## ✨ Features

### 👤 User Features
- User registration and login.
- JWT-based authentication.
- Browse products and categories.
- Product details.
- Shopping cart management.
- Wishlist management.
- Secure checkout flow.
- Multiple delivery addresses.
- Order placement and order history.
- User profile management.
- Profile image upload.
- Password change and password reset.

### 🛒 Shopping Features
- Product search and browsing.
- Product pricing and stock management.
- Coupon code functionality.
- Discount calculation.
- Shipping charge calculation.
- Tax calculation.
- Cash on Delivery and mock online payment flow.

### ⚙️ Admin Features
- Admin dashboard.
- Product management (CRUD).
- Category management.
- Order management.
- Customer management.
- Coupon management.
- Store settings.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- Tailwind CSS
- Axios
- React Router
- Lucide React

### Backend
- Python
- Django
- Django REST Framework
- Simple JWT
- PostgreSQL
- Pillow

### Database
- PostgreSQL
- Neon PostgreSQL

### Deployment & Tools
- Git & GitHub
- Vercel
- Render
- Neon

## 📁 Project Structure

```text
SnapMart/
│
├── Backend/
│   ├── accounts/
│   ├── products/
│   ├── orders/
│   ├── config/
│   ├── media/
│   ├── requirements.txt
│   └── manage.py
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── data/
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## 🚀 Getting Started

Follow these steps to run SnapMart locally.

### 1. Clone the Repository

```bash
git clone https://github.com/deepanshupal-dev/SnapMart.git

cd SnapMart
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd Backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment:

**Windows:**

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Environment Variables

Create a `.env` file inside the `Backend` directory.

Configure the following variables:

```env
DJANGO_DEBUG=True
DJANGO_SECRET_KEY=your-secret-key

DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_HOST=your_database_host
DB_PORT=5432

ENABLE_MOCK_PAYMENTS=True
```

Add your email configuration if you want to use email-related features such as password reset.

**Important:** Never commit your `.env` file or expose secret keys and database credentials.

### 4. Database Migrations

Run:

```bash
python manage.py migrate
```

Create a superuser:

```bash
python manage.py createsuperuser
```

Start the backend server:

```bash
python manage.py runserver
```

Backend will run at:

```text
http://127.0.0.1:8000/
```

### 5. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd Frontend
```

Install dependencies:

```bash
npm install
```

Configure the frontend API base URL according to your backend configuration.

Start the development server:

```bash
npm run dev
```

Frontend will run at:

```text
http://localhost:5173/
```

## 🔐 Authentication

SnapMart uses JWT authentication through Django REST Framework and Simple JWT.

Authentication includes:

- User registration.
- User login.
- Access and refresh tokens.
- Token refresh.
- Profile management.
- Password change.
- Password reset.

## 💳 Payment System

SnapMart includes a mock online payment flow for learning and development purposes.

The application also supports Cash on Delivery.

The mock payment implementation does not represent a real payment gateway transaction.

## ☁️ Deployment Architecture

SnapMart is deployed using the following services:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Neon PostgreSQL |
| Source Code | GitHub |

## 📚 Learning Outcomes

Through this project, I worked on:

- Building a full-stack application.
- Developing REST APIs using Django REST Framework.
- Implementing JWT authentication.
- Working with PostgreSQL.
- Frontend and backend integration.
- Managing application state in React.
- Implementing CRUD operations.
- Handling user accounts and orders.
- Configuring environment variables.
- Deploying a full-stack application.

## 👨‍💻 Developer

**Deepanshu Pal**

BCA Graduate | Aspiring Full Stack Developer

- GitHub: https://github.com/deepanshupal-dev

---

⭐ If you find this project interesting, consider giving it a star!
