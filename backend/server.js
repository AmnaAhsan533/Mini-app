const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
require('dotenv').config();

const app = express();

// ── Middleware 
app.use(cors({ origin: '*' }));
app.use(express.json());

// ── Recipe Schema & Model 
const recipeSchema = new mongoose.Schema(
  {
    title:       { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    ingredients: { type: [String], default: [] },
    steps:       { type: [String], default: [] },
    cookTime:    { type: Number, default: 0 },
    servings:    { type: Number, default: 1 },
    tags:        { type: [String], default: [] },
  },
  { timestamps: true }
);

// Full-text search index across title, description, tags
recipeSchema.index({ title: 'text', description: 'text', tags: 'text' });

const Recipe = mongoose.model('Recipe', recipeSchema);

// ── Routes 

// Health check
app.get('/api/health', (_, res) => res.json({ ok: true }));

// GET all recipes — optional ?q=search term
app.get('/api/recipes', async (req, res) => {
  try {
    const filter = req.query.q ? { $text: { $search: req.query.q } } : {};
    const recipes = await Recipe.find(filter).sort({ createdAt: -1 });
    res.json(recipes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single recipe
app.get('/api/recipes/:id', async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ error: 'Not found' });
    res.json(recipe);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create
app.post('/api/recipes', async (req, res) => {
  try {
    const recipe = await Recipe.create(req.body);
    res.status(201).json(recipe);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update
app.put('/api/recipes/:id', async (req, res) => {
  try {
    const recipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!recipe) return res.status(404).json({ error: 'Not found' });
    res.json(recipe);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE
app.delete('/api/recipes/:id', async (req, res) => {
  try {
    await Recipe.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Connect DB then start server 
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    const PORT = process.env.PORT || 5000;
    // '0.0.0.0' is required in Codespaces — 'localhost' won't be port-forwarded
    app.listen(PORT, '0.0.0.0', () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('❌ DB connection failed:', err.message);
    process.exit(1);
  });