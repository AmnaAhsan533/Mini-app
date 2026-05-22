## 1. How to run
To run this project locally on a fresh machine, ensure you have Node.js (v18+) and MongoDB installed and running on your system.

Step 1: Environment Setup
Create a .env file at the root of the server directory with the following variables:

Code snippet
PORT=5000
MONGO_URI=mongodb://localhost:27017/recipe-app
Step 2: Install Dependencies & Start the Backend

Bash
# Navigate to the server directory, install, and launch
cd server
npm install
npm start
Step 3: Install Dependencies & Start the Frontend

Bash
# Open a new terminal instance, navigate to the client directory, install, and launch
cd client
npm install
npm run dev
Note: The frontend development server runs via Vite, which uses a built-in proxy configuration to seamlessly forward requests from the UI to the Express backend API.

## 2. Stack choice
I chose the MERN stack (specifically Node.js, Express, React, and MongoDB/Mongoose) for a couple of key reasons:

Rapid UI State Modification: React's declarative nature makes handling the interactive switching between dynamic conditional states (List view, Detail view, Create/Edit forms) highly fluid without requiring messy, manual DOM manipulations.

Dynamic Document Schema: Recipes are inherently unstructured; one recipe might require highly detailed arrays for ingredients and multi-line cooking steps, while another might just be a title, description, and tags. MongoDB handles this flexible document format gracefully without demanding complex SQL table joins.

What would have been a worse choice and why?
A worse choice for this specific task would have been a low-level language or a heavy enterprise architecture like Java with Spring Boot and a relational PostgreSQL database.

While highly reliable at massive scale, it introduces a massive amount of strict template boilerplate code and requires strict schema migrations just to add a single array field (like a new tags collection or mapping table). Given the timeframe and nimble nature of this persistent mini-app, the heavy configuration overhead would slow down development without offering a tangible benefit.

## 3. One real edge case
File: client/src/App.jsx (or your entry file containing the RecipeForm component)

Line Target: Inside the handleSubmit execution scope within RecipeForm.

The Edge Case handled: Empty input arrays with unexpected line breaks or white space trailing behind characters when processing user inputs for ingredients and steps.

How it's handled:
When a user finishes writing an ingredient line and hits "Enter", they often accidently create empty trailing lines or add messy whitespace spacing. The code handles this via the fromLines transformation utility:

JavaScript
const fromLines = (str) => str.split('\n').map(s => s.trim()).filter(Boolean);
What would happen without it:
Without .map(s => s.trim()).filter(Boolean), the application would blindly accept empty line breaks and transmit them directly to the database. When the UI attempts to read and display these elements back to the user inside the RecipeDetail component view:

JavaScript
{recipe.ingredients.map((item, i) => <li key={i}>{item}</li>)}
The render process would produce empty bullet points () in the interface, creating broken, unpolished UI lists.

## 4. AI usage
I utilized an AI assistant across three primary stages of building this application:

Database Index Setup: I asked the AI how to configure a fast database search option over multiple textual layout strings simultaneously inside a schema. It supplied the exact Mongoose compound multi-index schema syntax: recipeSchema.index({ title: 'text', description: 'text', tags: 'text' });.

Vite Proxy Mapping: I asked the AI how to cleanly connect a decoupled frontend dev server to an express backend instance without running into pesky CORS blockades. It provided the configuration layout mapping patterns for vite.config.js.

CSS Theme Styling Boilerplate: I asked the AI to output a clean, minimalist monospace "typewriter/index-card" layout styling kit to avoid spending hours writing custom raw vanilla styles from absolute scratch.

What I changed from the AI output & Why:
The AI initially generated a standard CSS theme utilizing modern native browser fonts (like system-ui sans-serif layouts) with rounded card components.

I explicitly rejected this and forced a rewrite to adopt a strict monospace typography system ('Courier New') layered over a retro recipe card background (rgb(250, 250, 194)). I stripped out the smooth border-radius curves it gave me and substituted clean, sharp 1px solid #1a1a1a grid borders. This structural change visually anchors the design, giving it a intentional, stylized retro notebook appearance instead of looking like a generic default software bootstrap template.

## 5. Honest gap
The most apparent architectural gap in this current codebase is the lack of Server-Side Pagination and Throttling inside the global search endpoint route (GET /api/recipes).

Right now, the route performs a sweeping read operation across the database:

JavaScript
const recipes = await Recipe.find(filter).sort({ createdAt: -1 });
If a user scales this application over time to hold thousands of recipes, this single endpoint will attempt to fetch, stringify, and send megabytes of JSON text across the network inside a single payload request loop. It would inevitably cause noticeable UI stuttering and place immense processing pressure on the database engine memory pools.

How I would fix it with another day:
I would introduce explicit server pagination limits using a query controller framework layout like .skip() and .limit() on the Express router pipeline:

JavaScript
const page = parseInt(req.query.page) || 1;
const limit = 20; // safe payload batch sizing
const recipes = await Recipe.find(filter)
  .sort({ createdAt: -1 })
  .skip((page - 1) * limit)
  .limit(limit);
I would then pair this updated API design with an "Infinite Scroll" intersection observer hook or a standard numerical page toggle block built right into the UI's RecipeList component dashboard.