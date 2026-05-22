# ANSWERS.md

## 1. How to Run

**Prerequisites:** Node.js 18+, a MongoDB Atlas cluster (free tier works)

```bash
# Install
cd backend  && npm install && cd ..
cd frontend && npm install && cd ..

# Configure — paste your Atlas URI
# Edit backend/.env → set MONGO_URI

# Run (two terminals)
cd backend  && npm run dev    # Terminal 1 — port 5000
cd frontend && npm run dev    # Terminal 2 — port 5173
```

**Codespaces:** open Ports tab, set port 5173 to Public, click the globe icon.  
**Atlas:** Network Access → Add IP → Allow from Anywhere (0.0.0.0/0), because Codespaces IPs are dynamic.

---

## 2. Stack Choice

**Why MERN + Atlas:**
- MongoDB documents map naturally to recipes (variable-length arrays for ingredients/steps, tag arrays) — no join tables needed
- Atlas free tier persists data independently of the Codespace filesystem, which resets on rebuild
- Vite's proxy config solves the Codespaces cross-port origin problem without runtime CORS hacks
- Express is low-ceremony for a small REST API

**Worse choice — SQLite:**  
Would need a join table for ingredients and steps (or store as JSON blobs, defeating relational purpose). The `.db` file lives in the Codespace filesystem which resets on environment rebuild — data loss on every rebuild.

**Worse choice — Create React App:**  
No built-in proxy config, slow HMR, officially deprecated. Poor Codespaces DX.

---

## 3. One Real Edge Case

**Codespaces cross-origin port blocking**

**File:** `frontend/vite.config.js` — the `proxy` block

Each forwarded port in Codespaces gets its own subdomain:  
`https://your-codespace-5173.app.github.dev` and `https://your-codespace-5000.app.github.dev`

If React calls `http://localhost:5000/api/recipes` directly, the browser resolves `localhost` to the user's local machine — not the Codespace. The request fails with `ERR_CONNECTION_REFUSED` and the app shows an empty list with no visible error.

The Vite proxy intercepts all `/api/*` requests server-side (machine-local, no browser involved), forwards them to `http://localhost:5000`, and returns the response. The browser only ever talks to one origin: port 5173.

Without this: every single API call silently fails in Codespaces.

---

## 4. AI Usage

| Where | Tool | What I asked | What it gave |
|---|---|---|---|
| server.js structure | Claude | "Single-file Express + Mongoose server with text search for recipes" | Full server with schema, routes, and DB connect block |
| vite.config.js | Claude | "Codespaces blocks localhost calls between ports, fix in Vite" | Proxy config + `host: 0.0.0.0` |
| RecipeForm state | Claude | "React controlled form with textarea for ingredients as one-per-line" | Form with toLines/fromLines helpers |
| App.css | Claude | "Minimal monospace CSS for a recipe CRUD app" | Full stylesheet |

**What I changed:** Claude's original form used `<form onSubmit={e => { e.preventDefault(); ... }}>`. I replaced the `<form>` with a `<div>` and moved submission to `onClick` on the button. Two reasons: (1) pressing Enter in the search bar was accidentally submitting the recipe form because both were in the DOM simultaneously, and (2) the `<form>` tag approach requires careful `e.preventDefault()` placement — the button onClick pattern is more explicit and easier to reason about in React.

---

## 5. Honest Gap

**No loading/error state on form submission.**  
Right now if the Atlas connection is slow or the network drops mid-save, the Create/Update button does nothing visible — no spinner, no timeout, no retry.

**Fix with another day:** Add a `submitting` boolean state to `RecipeForm`, disable the button and show "Saving…" text during the `await` call, and display a persistent error banner (not just a paragraph) with a retry option if the request fails. Add `axios` request timeout of 8 seconds so it fails fast rather than hanging.