const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // Allows Express to parse JSON data sent in request bodies

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB Atlas Cloud Database'))
  .catch((err) => console.error('❌ Database connection error:', err));

// Define Data Schema & Model
const bookmarkSchema = new mongoose.Schema({
  title: { type: String, required: true },
  url: { type: String, required: true },
  tags: [String],
  isBroken: { type: Boolean, default: false }
});

const Bookmark = mongoose.model('Bookmark', bookmarkSchema);

// --- API ROUTES (CRUD) ---

// 1. GET ALL BOOKMARKS
app.get('/bookmarks', async (req, res) => {
  try {
    const bookmarks = await Bookmark.find();
    res.json(bookmarks); // Sends back the array of bookmarks as JSON
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching data' });
  }
});

// 2. CREATE A BOOKMARK
app.post('/bookmarks', async (req, res) => {
  try {
    const { title, url } = req.body;

    // EDGE CASE GRACEFUL HANDLING: Validate URL structure before executing
    try {
      new URL(url); 
    } catch (_) {
      return res.status(400).json({ message: 'Malformed URL pattern provided.' });
    }

    // Advanced Feature: Automated Basic Tagging based on URL content
    const calculatedTags = ['saved'];
    if (url.includes('github.com')) calculatedTags.push('developer');
    if (url.includes('youtube.com') || url.includes('netflix.com')) calculatedTags.push('entertainment');

    // Advanced Feature: Auto link-checking check using native node fetch
    let linkIsBroken = false;
    try {
      const response = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(3000) });
      if (!response.ok) linkIsBroken = true;
    } catch (e) {
      linkIsBroken = true; // URL timed out or host unreachable
    }

    const newBookmark = new Bookmark({
      title,
      url,
      tags: calculatedTags,
      isBroken: linkIsBroken
    });

    const savedBookmark = await newBookmark.save();
    res.status(201).json(savedBookmark);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating item' });
  }
});

// 3. DELETE A BOOKMARK
app.delete('/bookmarks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Bookmark.findByIdAndDelete(id);
    res.json({ message: 'Bookmark successfully cleared' });
  } catch (error) {
    res.status(500).json({ message: 'Server error dropping item' });
  }
});

// Start listening for network traffic
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server successfully spinning on port ${PORT}`);
});