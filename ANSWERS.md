## **1. How to run**

To run this project locally on a fresh machine, ensure you have Node.js (v18+) and MongoDB installed and running on your system.

**Step 1: Environment Setup**
Create a `.env` file at the root of the server directory with the following variables:

```bash
PORT=5000
MONGO_URI=mongodb://localhost:27017/recipe-app
```

**Step 2: Install Dependencies & Start the Backend**

```bash
# Navigate to the server directory, install, and launch
cd server
npm install
npm start
```

**Step 3: Install Dependencies & Start the Frontend**

```bash
# Open a new terminal instance, navigate to the client directory, install, and launch
cd client
npm install
npm run dev
```

> Note: The frontend development server runs via Vite, which uses a built-in proxy configuration to seamlessly forward requests from the UI to the Express backend API.

## **2. Stack choice**

I chose the MERN stack (Node.js, Express, React, and MongoDB/Mongoose) for a couple of key reasons:

- **Rapid UI State Modification:** React's declarative model makes handling interactive state transitions (List view, Detail view, Create/Edit forms) fluid without manual DOM manipulation.
- **Dynamic Document Schema:** Recipes have a flexible structure; MongoDB makes it easy to store arrays and optional fields without complex SQL joins.

**What would have been a worse choice and why?**

A worse choice would have been a heavy-stack architecture like Java with Spring Boot and PostgreSQL.

- It adds significant boilerplate.
- It requires strict schema migrations for even small document model changes.
- For a small, nimble mini-app, that overhead would slow development without clear benefit.

## **3. One real edge case**

**File:** `frontend/src/App.jsx`

**Line target:** Inside the `handleSubmit` execution scope within `RecipeForm`.

**Edge case handled:** Empty input arrays with unexpected line breaks or trailing whitespace when processing user inputs for ingredients and steps.

**How it's handled:**

```javascript
15. const fromLines = (str) => str.split('\n').map(s => s.trim()).filter(Boolean);
```

**What would happen without it:**

Without `.map(s => s.trim()).filter(Boolean)`, the app would accept empty lines and whitespace as valid array entries. When the UI rendered those values in `RecipeDetail`, it would produce empty bullet points and a broken-looking list:

```jsx
{recipe.ingredients.map((item, i) => <li key={i}>{item}</li>)}
```

## **4. AI usage**

I utilized an AI assistant across three primary stages of building this application:

- **Database Index Setup:** Asked how to create a fast search index over multiple text fields. Result: `recipeSchema.index({ title: 'text', description: 'text', tags: 'text' });`.
- **Vite Proxy Mapping:** Asked how to connect a decoupled frontend dev server to an Express backend without CORS issues. Result: Vite proxy configuration for `vite.config.js`.
- **CSS Theme Styling Boilerplate:** Asked for a clean monospace “typewriter/index-card” layout kit to avoid writing raw CSS from scratch.

**What I changed from the AI output & why:**

The AI originally outputted a standard HTML <form onSubmit={e => { e.preventDefault(); ... }}> tag setup for the creation interface. I deliberately broke this down, replacing the <form> tag with a standard container <div> and moving the submission triggering handler directly onto the button's explicit onClick parameter. I did this for two crucial engineering reasons:

**DOM Conflict Mitigation:** When both components were present in the virtual DOM simultaneously, hitting "Enter" in the global search bar header mistakenly triggered a submission event handler on the active recipe creation form.

**State Predictability:** The conventional HTML <form> approach introduces bubbling behaviors requiring careful placement of e.preventDefault(). Migrating the data payload assembly strictly onto a button element's onClick context provides a more deterministic, explicit control flow that is far easier to isolate and debug within the React state lifecycle.

## **5. Honest gap**

The main architectural gap in this codebase is the lack of server-side pagination and throttling on the global search endpoint `GET /api/recipes`.

Right now, the route performs a full collection read:

```javascript
const recipes = await Recipe.find(filter).sort({ createdAt: -1 });
```

If the app grows to thousands of recipes, this will:

- fetch too much data in a single request
- slow down response times
- increase server and database load

**How I would fix it with another day:**

Introduce pagination using query parameters and MongoDB cursor controls:

```javascript
const page = parseInt(req.query.page) || 1;
const limit = 20; // safe payload batch sizing
const recipes = await Recipe.find(filter)
  .sort({ createdAt: -1 })
  .skip((page - 1) * limit)
  .limit(limit);
```

Then pair this API change with UI pagination or an infinite-scroll hook in the `RecipeList` component.
