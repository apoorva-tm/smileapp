# Deployment Guide for Smile App

## GitHub Deployment Steps

### 1. Initialize Git Repository

```bash
git init
```

### 2. Add All Files

```bash
git add .
```

### 3. Create Initial Commit

```bash
git commit -m "Initial commit: Smile App with Instagram-like features and chat"
```

### 4. Create GitHub Repository

1. Go to [GitHub.com](https://github.com)
2. Click "New repository"
3. Name it (e.g., "smile-app")
4. **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click "Create repository"

### 5. Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. Use these:

```bash
git remote add origin https://github.com/YOUR_USERNAME/smile-app.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

## Important Notes for Deployment

### Environment Variables

**DO NOT commit `.env` files!** They are already in `.gitignore`.

When deploying:
1. Create a `.env` file in the `server/` directory with:
   ```
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   PORT=5000
   CLIENT_URL=http://localhost:3000
   ```

### For Production Deployment (Heroku, Vercel, etc.)

#### Backend (Server):
- Deploy to: Heroku, Railway, Render, or similar
- Set environment variables in the platform's dashboard
- Make sure MongoDB connection string is accessible
- Ensure port is configurable via `process.env.PORT`

#### Frontend (Client):
- Deploy to: Vercel, Netlify, or similar
- Set environment variable: `REACT_APP_API_URL` to your backend URL
- Update API calls to use the production backend URL

### Recommended Deployment Platforms

1. **Frontend**: Vercel or Netlify (free, easy setup)
2. **Backend**: Railway, Render, or Heroku (free tiers available)

## Post-Deployment Checklist

- [ ] Environment variables are set
- [ ] MongoDB connection is working
- [ ] CORS is configured for production URL
- [ ] Socket.io connection URL is updated
- [ ] File uploads directory is configured
- [ ] API endpoints are accessible

