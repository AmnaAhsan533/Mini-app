import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

// ── API helpers (relative paths → Vite proxy handles routing to backend) ──
const api = {
  list:   (q = '') => axios.get(`/api/recipes${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  get:    (id)     => axios.get(`/api/recipes/${id}`),
  create: (data)   => axios.post('/api/recipes', data),
  update: (id, d)  => axios.put(`/api/recipes/${id}`, d),
  remove: (id)     => axios.delete(`/api/recipes/${id}`),
};

// ── Helpers 
const toLines   = (arr) => (arr ?? []).join('\n');
const fromLines = (str) => str.split('\n').map(s => s.trim()).filter(Boolean);


// SearchBar
function SearchBar({ onSearch }) {
  const [val, setVal] = useState('');
  const submit = () => onSearch(val);
  const clear  = () => { setVal(''); onSearch(''); };

  return (
    <>
      <input
        value={val}
        onChange={e => setVal(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && submit()}
        placeholder="Search title, tag, description…"
      />
      <button onClick={submit}>Search</button>
      <button onClick={clear}>Clear</button>
    </>
  );
}

// RecipeList
function RecipeList({ recipes, loading, onSelect, onEdit, onDelete }) {
  if (loading) return <p className="empty">Loading…</p>;
  if (!recipes.length) return <p className="empty">No recipes yet. Create one!</p>;

  return (
    <table>
      <thead>
        <tr>
          <th>Title</th>
          <th>Cook Time</th>
          <th>Servings</th>
          <th>Tags</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {recipes.map(r => (
          <tr key={r._id}>
            <td>
              <button className="link-btn" onClick={() => onSelect(r)}>
                {r.title}
              </button>
            </td>
            <td>{r.cookTime ? `${r.cookTime} min` : '—'}</td>
            <td>{r.servings}</td>
            <td>{r.tags.length ? r.tags.join(', ') : '—'}</td>
            <td>
              <div className="actions">
                <button onClick={() => onEdit(r)}>Edit</button>
                <button className="danger" onClick={() => onDelete(r._id)}>Delete</button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// RecipeDetail
function RecipeDetail({ recipe, onEdit, onDelete, onBack }) {
  return (
    <div className="detail">
      <button onClick={onBack}>← Back</button>
      <h2 style={{ marginTop: '.8rem' }}>{recipe.title}</h2>

      <p className="meta">
        {recipe.cookTime ? `⏱ ${recipe.cookTime} min` : ''}&nbsp;&nbsp;
        {recipe.servings ? `🍽 ${recipe.servings} servings` : ''}
      </p>

      {recipe.description && <p style={{ marginBottom: '.8rem' }}>{recipe.description}</p>}

      <h3>Ingredients</h3>
      <ul>
        {recipe.ingredients.map((item, i) => <li key={i}>{item}</li>)}
      </ul>

      <h3>Steps</h3>
      <ol>
        {recipe.steps.map((step, i) => <li key={i}>{step}</li>)}
      </ol>

      {recipe.tags.length > 0 && (
        <p className="tags" style={{ marginTop: '.8rem' }}>
          {recipe.tags.map(t => <span key={t}>{t}</span>)}
        </p>
      )}

      <div className="detail-actions">
        <button className="primary" onClick={onEdit}>Edit</button>
        <button className="danger"  onClick={onDelete}>Delete</button>
      </div>
    </div>
  );
}

// RecipeForm  (create + edit)
function RecipeForm({ recipe, onSaved, onCancel }) {
  const isEdit = Boolean(recipe);

  const [form, setForm] = useState({
    title:       recipe?.title             ?? '',
    description: recipe?.description       ?? '',
    ingredients: toLines(recipe?.ingredients),
    steps:       toLines(recipe?.steps),
    cookTime:    recipe?.cookTime?.toString() ?? '',
    servings:    recipe?.servings?.toString() ?? '1',
    tags:        recipe?.tags?.join(', ')   ?? '',
  });

  const [error, setError] = useState('');

  const set = field => e => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.title.trim()) { setError('Title is required.'); return; }

    const payload = {
      title:       form.title.trim(),
      description: form.description.trim(),
      ingredients: fromLines(form.ingredients),
      steps:       fromLines(form.steps),
      cookTime:    Number(form.cookTime) || 0,
      servings:    Number(form.servings) || 1,
      tags:        form.tags.split(',').map(t => t.trim()).filter(Boolean),
    };

    try {
      isEdit ? await api.update(recipe._id, payload) : await api.create(payload);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error ?? 'Save failed. Check console.');
    }
  };

  return (
    <div className="form-box">
      <h2>{isEdit ? 'Edit Recipe' : 'New Recipe'}</h2>
      {error && <p className="error-msg">{error}</p>}

      <div className="field">
        <label>Title *</label>
        <input value={form.title} onChange={set('title')} placeholder="e.g. Spaghetti Carbonara" />
      </div>

      <div className="field">
        <label>Description</label>
        <input value={form.description} onChange={set('description')} placeholder="Short summary" />
      </div>

      <div className="field">
        <label>Ingredients <small>(one per line)</small></label>
        <textarea rows={5} value={form.ingredients} onChange={set('ingredients')}
          placeholder={"2 cups flour\n1 tsp salt\n3 eggs"} />
      </div>

      <div className="field">
        <label>Steps <small>(one per line)</small></label>
        <textarea rows={5} value={form.steps} onChange={set('steps')}
          placeholder={"Boil water\nAdd pasta\nDrain and serve"} />
      </div>

      <div className="field-row">
        <div className="field">
          <label>Cook Time <small>(minutes)</small></label>
          <input type="number" min="0" value={form.cookTime} onChange={set('cookTime')} placeholder="30" />
        </div>
        <div className="field">
          <label>Servings</label>
          <input type="number" min="1" value={form.servings} onChange={set('servings')} placeholder="4" />
        </div>
      </div>

      <div className="field">
        <label>Tags <small>(comma-separated)</small></label>
        <input value={form.tags} onChange={set('tags')} placeholder="vegan, quick, pasta" />
      </div>

      <div className="form-actions">
        <button className="primary" onClick={handleSubmit}>{isEdit ? 'Update' : 'Create'}</button>
        <button onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

// App  (root)
export default function App() {
  const [recipes,  setRecipes]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [query,    setQuery]    = useState('');
  const [selected, setSelected] = useState(null);   // detail view
  const [editing,  setEditing]  = useState(null);   // form: null = new, object = edit
  const [showForm, setShowForm] = useState(false);

  const fetchRecipes = useCallback(async (q = '') => {
    setLoading(true);
    try {
      const { data } = await api.list(q);
      setRecipes(data);
    } catch {
      console.error('Failed to fetch recipes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRecipes(); }, [fetchRecipes]);

  const handleSearch = (q) => { setQuery(q); fetchRecipes(q); };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this recipe?')) return;
    await api.remove(id);
    if (selected?._id === id) setSelected(null);
    fetchRecipes(query);
  };

  const handleSaved = () => {
    setShowForm(false);
    setEditing(null);
    setSelected(null);
    fetchRecipes(query);
  };

  const openNew  = () => { setEditing(null);  setSelected(null); setShowForm(true); };
  const openEdit = (r) => { setEditing(r);    setSelected(null); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditing(null); };

  return (
    <div className="container">
      <h1>🍳 Recipes</h1>

      {/* ── Toolbar ── */}
      {!showForm && (
        <div className="toolbar">
          <SearchBar onSearch={handleSearch} />
          <button className="primary" onClick={openNew}>+ New Recipe</button>
        </div>
      )}

      {/* ── Form (create / edit) ── */}
      {showForm && (
        <RecipeForm
          recipe={editing}
          onSaved={handleSaved}
          onCancel={closeForm}
        />
      )}

      {/* ── Detail view ── */}
      {selected && !showForm && (
        <RecipeDetail
          recipe={selected}
          onEdit={() => openEdit(selected)}
          onDelete={() => handleDelete(selected._id)}
          onBack={() => setSelected(null)}
        />
      )}

      {/* ── List ── */}
      {!selected && !showForm && (
        <RecipeList
          recipes={recipes}
          loading={loading}
          onSelect={setSelected}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}