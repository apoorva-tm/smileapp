# Quick Setup Guide

## Step 1: Create Environment File

Create a `.env` file in the `server/` directory with the following content:

```
MONGODB_URI=mongodb+srv://apoorva:expelon@cluster0.orgqi3l.mongodb.net/?appName=Cluster0
JWT_SECRET=your_secret_key_change_in_production
PORT=5000
```

## Step 2: Create Uploads Directory

Create the uploads directory for storing images:

```bash
mkdir server/uploads
```

## Step 3: Install Dependencies

Run this command from the root directory:

```bash
npm run install-all
```

Or install separately:

```bash
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..
```

## Step 4: Start the Application

To run both server and client together:

```bash
npm run dev
```

Or run them separately:

**Terminal 1 (Server):**
```bash
cd server
npm run dev
```

**Terminal 2 (Client):**
```bash
cd client
npm start
```

The app will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## Notes

- Make sure MongoDB connection string is correct
- JWT_SECRET can be any random string for development
- Images will be stored in `server/uploads/` directory

