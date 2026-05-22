# Recipes App

MERN stack — MongoDB Atlas, Express, React, Node.js

## Run on a fresh machine

### 1. Install dependencies
```bash
cd backend  && npm install && cd ..
cd frontend && npm install && cd ..
```

### 2. Set your MongoDB connection string
Edit `backend/.env`:
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/recipesdb?retryWrites=true&w=majority
PORT=5000
### 3. Start backend (Terminal 1)
```bash
cd backend && npm run dev
```

### 4. Start frontend (Terminal 2)
```bash
cd frontend && npm run dev
```

### 5. Open the app
- **Local:** http://localhost:5173  
- **Codespaces:** Ports tab → port 5173 → click the globe 🌐 icon  
  Make sure port 5173 is set to **Public** visibility.

## Feature beyond CRUD
Full-text search powered by a MongoDB `$text` index across title, description, and tags.
Type in the search bar and press Enter — queries run on the database, not the client.