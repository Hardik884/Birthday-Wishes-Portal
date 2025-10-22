# Birthday Wishes Portal

A beautiful, interactive birthday wishes board built with React, TypeScript, Vite, Tailwind CSS, and AWS services.

## AWS Architecture

This project uses the following AWS services:

- **S3**: Hosts the frontend static site
- **CloudFront**: Delivers the frontend globally with HTTPS and caching
- **API Gateway**: Provides REST API endpoints for the backend
- **Lambda**: Runs the backend logic (Express app) serverlessly
- **DynamoDB**: Stores all birthday wishes
- **IAM**: Manages secure access between services

All infrastructure is serverless and scalable.

## Features

- 🎉 Add birthday wishes with name, message, and optional photo
- 🌓 Dark mode / Light mode toggle
- 🎊 Confetti animation when adding wishes
- 📱 Fully responsive design
- ⚡ Fast, serverless data storage with AWS DynamoDB
- ✨ Smooth animations with Framer Motion

## Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- Framer Motion (animations)
- Lucide React (icons)
- React Hot Toast (notifications)
- Canvas Confetti

**Backend:**
- Express.js (REST API, deployed on Lambda)
- AWS DynamoDB (database)
- AWS Lambda (serverless compute)
- AWS API Gateway (REST endpoints)
- AWS IAM (permissions)

## Prerequisites

- Node.js 18+ 
- AWS Account (for DynamoDB)
- AWS CLI configured (for deployment)

## Setup Instructions

### 1. Install Dependencies

```powershell
npm install
```

### 2. Set Up DynamoDB

**Option A: AWS DynamoDB (Production)**
```bash
# Create table
aws dynamodb create-table \
  --table-name birthday_wishes \
  --attribute-definitions \
    AttributeName=pk,AttributeType=S \
    AttributeName=created_at,AttributeType=S \
  --key-schema \
    AttributeName=pk,KeyType=HASH \
    AttributeName=created_at,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST \
  --region ap-south-1
```

**Option B: DynamoDB Local (Development)**
```bash
# Start DynamoDB Local via Docker
docker run -p 8000:8000 amazon/dynamodb-local

# Create local table
aws dynamodb create-table \
  --table-name birthday_wishes \
  --attribute-definitions \
    AttributeName=pk,AttributeType=S \
    AttributeName=created_at,AttributeType=S \
  --key-schema \
    AttributeName=pk,KeyType=HASH \
    AttributeName=created_at,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST \
  --endpoint-url http://localhost:8000 \
  --region us-east-1
```



### 3. Configure Environment Variables

Copy the example env file:
```powershell
Copy-Item .env.example .env
```

Edit `.env` and update DynamoDB configuration:
```env
# DynamoDB Configuration
DDB_TABLE_NAME=birthday_wishes
AWS_REGION=ap-south-1

# For local development with DynamoDB Local, uncomment:
# DYNAMODB_ENDPOINT=http://localhost:8000

# Frontend API URL
VITE_API_URL=http://localhost:3001
```


### 4. Run the Application

**Option A: Run frontend and backend separately**

Terminal 1 - Start backend server:
```powershell
npm run dev:server
```

Terminal 2 - Start frontend:
```powershell
npm run dev
```

**Option B: Run both concurrently**
```powershell
npm run dev:all
```

The app will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Available Scripts

- `npm run dev` - Start Vite dev server (frontend only)
- `npm run dev:server` - Start Express server (backend only)
- `npm run dev:all` - Run both frontend and backend concurrently
- `npm run build` - Build frontend for production
- `npm run build:server` - Compile backend TypeScript
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run typecheck` - Check TypeScript types



## API Endpoints

- `GET /api/wishes` - Fetch all wishes (sorted by newest first)
- `POST /api/wishes` - Add a new wish
  ```json
  {
    "name": "John Doe",
    "message": "Happy Birthday!",
    "photo_url": "https://example.com/photo.jpg"
  }
  ```
- `GET /api/health` - Health check endpoint

## Production Deployment

### Build the application:

```powershell
# Build frontend
npm run build

# Build backend
npm run build:server
```

### Deploy:

1. Upload `dist/` folder (frontend) to static hosting (Vercel, Netlify, etc.)
2. Upload `server/` folder and `dist/` (compiled backend) to Node.js hosting (Railway, Render, etc.)
3. Set environment variables on your hosting platform

## Troubleshooting



### Port Already in Use
- Change `PORT` in `.env` file
- Update `VITE_API_URL` to match new backend port

### CORS Errors
- Ensure backend is running on port 3001 (or update VITE_API_URL)
- Check that cors middleware is enabled in server

### Dark Mode Not Working
- Hard reload the page (Ctrl+F5)
- Check browser console for errors
- Verify Tailwind config has `darkMode: 'class'`

## License

MIT

## Credits

Built with ❤️ using React, TypeScript, and AWS (CloudFront, S3, Lambda, API Gateway, DynamoDB, IAM)
