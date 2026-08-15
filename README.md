# Growra

Growra is a full-stack application with an Expo mobile app and a Node.js backend. It includes user authentication, OTP signup flow, Google login flow, and a news feed powered by an external API.

## Project structure

- app/ - Expo React Native app
- backend/ - Express server and API routes
- .gitignore - repository ignore rules for secrets and local files
- .env.example - template for required environment variables

## Requirements

Before you start, install:

- Node.js 18 or newer
- npm
- PostgreSQL
- Android Studio or iOS simulator if you want to run the mobile app on emulator/device
- Git

## 1. Clone the repository

```bash
git clone https://github.com/NIKHILGONUGUNTA-STACK/growra.git
cd growra
```

## 2. Configure environment variables

Create a local `.env` file in the root of the project. This file is ignored by Git and should never be committed.

Example:

```bash
PORT=5000
DB_USER=postgres
DB_HOST=localhost
DB_NAME=growra_db
DB_PASSWORD=your_postgres_password
DB_PORT=5432
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
NEWSDATA_KEY=your_newsdata_api_key
```

You can use the provided template as a starting point:

```bash
copy .env.example .env
```

If you are on macOS or Linux, use:

```bash
cp .env.example .env
```

Important:
- Do not push `.env` files to Git
- Do not commit real passwords, keys, or email credentials
- Use `.env.example` only for placeholders

## 3. Set up PostgreSQL

Create a PostgreSQL database named `growra_db` or change the value in your `.env` file.

Then create the tables required by the backend. Example schema:

```sql
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS otps;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  mobile VARCHAR(15) UNIQUE NOT NULL,
  country VARCHAR(50) DEFAULT 'India',
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE otps (
  email VARCHAR(100) PRIMARY KEY,
  otp_code VARCHAR(10) NOT NULL,
  expires_at TIMESTAMP NOT NULL
);
```

If you already have a database user created, make sure the username and password in the `.env` file match your PostgreSQL setup.

## 4. Install backend dependencies

```bash
cd backend
npm install
```

## 5. Run the backend

From the backend folder:

```bash
node server.js
```

Or with nodemon:

```bash
npx nodemon server.js
```

The backend server should start on port 5000 by default.

## 6. Install app dependencies

Open a second terminal and run:

```bash
cd app
npm install
```

## 7. Run the Expo app

```bash
cd app
npx expo start
```

Then choose one of the following:
- Android emulator
- iOS simulator
- Expo Go on a physical device
- web preview

## 8. Backend API overview

The backend exposes the following routes:

### Authentication

- POST /api/auth/login
- POST /api/auth/signup-init
- POST /api/auth/signup-complete
- POST /api/auth/google

### News

- GET /api/news

## 9. Email configuration

The backend uses Gmail SMTP for OTP email sending.

Set these values in `.env`:

```bash
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
```

For Gmail, it is recommended to use an App Password rather than your normal account password.

## 10. News API configuration

The app fetches articles using NewsData API.

Set:

```bash
NEWSDATA_KEY=your_newsdata_api_key
```

If the key is missing, the `/api/news` endpoint returns an error instead of exposing a broken request.

## 11. Git safety rules

This project is configured to ignore local secrets and generated files. Important ones include:

- .env
- .env.local
- node_modules
- .expo
- dist
- build
- database dump files
- session files
- Android/iOS generated folders

Do not add these files to Git.

## 12. Typical development flow

```bash
git checkout main
# make code changes
git status
git add .
git commit -m "small update"
git push origin main
```

Use short and clear commit messages for everyday updates.

## 13. Troubleshooting

### Backend cannot connect to PostgreSQL

Check:
- PostgreSQL is running
- database name matches `.env`
- username and password match the local database
- port is correct

### Email OTP not sending

Check:
- `EMAIL_USER` and `EMAIL_PASS` are set correctly
- Gmail app password is enabled
- the app is using the correct credentials

### Expo app does not start

Check:
- packages installed with `npm install`
- Node version is compatible
- Metro has no stale cache issues

## 14. Notes

This project uses environment variables for configuration instead of hardcoding secrets into source files. That keeps credentials out of Git and helps prevent accidental exposure.

If you are working with a team, keep a `.env.example` file committed and provide real values privately to collaborators when needed.
