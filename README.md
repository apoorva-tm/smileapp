# Smile App

An Instagram-like social media platform built with React, Node.js, Express, and MongoDB.

## Features

- User authentication (Register/Login/Logout)
- User profiles with profile pictures and bio
- Create and share posts with images and captions
- Like and comment on posts
- Follow/unfollow users
- Personalized feed showing posts from followed users
- Real-time chat messaging with Socket.io
- Typing indicators in chat
- Responsive design with Tailwind CSS

## Tech Stack

### Frontend
- React
- React Router DOM
- Tailwind CSS
- Axios
- Socket.io Client (Real-time Chat)

### Backend
- Node.js
- Express
- MongoDB (Mongoose)
- JWT Authentication
- Multer (File Upload)
- bcryptjs (Password Hashing)
- Socket.io (Real-time Chat)

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB connection string

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Smile
   ```

2. **Install dependencies for all packages**
   ```bash
   npm run install-all
   ```
   
   Or install separately:
   ```bash
   # Install root dependencies
   npm install
   
   # Install server dependencies
   cd server
   npm install
   
   # Install client dependencies
   cd ../client
   npm install
   ```

3. **Setup environment variables**

   Copy the `.env.example` file in the server directory to `.env`:
   ```bash
   cd server
   cp .env.example .env
   ```
   
   Update the `.env` file with your MongoDB connection string and JWT secret:
   ```
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   PORT=5000
   ```

4. **Create uploads directory**
   ```bash
   mkdir server/uploads
   ```

### Running the Application

**Option 1: Run both server and client concurrently**
```bash
npm run dev
```

**Option 2: Run separately**

Terminal 1 (Server):
```bash
cd server
npm run dev
```

Terminal 2 (Client):
```bash
cd client
npm start
```

The server will run on `http://localhost:5000` and the client on `http://localhost:3000`.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Posts
- `GET /api/posts` - Get all posts
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create new post
- `DELETE /api/posts/:id` - Delete post
- `PUT /api/posts/:id/like` - Like/unlike post
- `POST /api/posts/:id/comment` - Add comment to post

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/:id/follow` - Follow/unfollow user

### Feed
- `GET /api/feed` - Get personalized feed (requires auth)

### Chat
- `GET /api/chat/conversations` - Get all conversations
- `GET /api/chat/messages/:userId` - Get messages with a user
- `GET /api/chat/search?q=query` - Search users for chat

## Project Structure

```
smile-app/
├── client/              # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context
│   │   ├── utils/       # Utility functions
│   │   └── App.js
│   └── package.json
├── server/              # Express backend
│   ├── routes/          # API routes
│   ├── models/          # MongoDB models
│   ├── middleware/      # Custom middleware
│   ├── config/          # Configuration files
│   ├── uploads/         # Uploaded images
│   └── server.js
└── package.json
```

## Usage

1. Register a new account or login with existing credentials
2. Create posts by uploading images with captions
3. Browse your feed to see posts from users you follow
4. Like and comment on posts
5. Visit user profiles to see their posts and follow/unfollow them
6. Edit your own profile from your profile page

## Notes

- Images are stored locally in `server/uploads/`
- JWT tokens expire after 30 days
- Maximum image size is 5MB for posts and 2MB for profile pictures
- Supported image formats: JPEG, JPG, PNG, GIF

## License

ISC

