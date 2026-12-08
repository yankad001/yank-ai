YANK AI — SETUP

Project structure:
- public/index.html, style.css, app.js: website frontend
- server.js: Node.js / Express backend
- package.json: dependencies and start command
- .env.example: example environment variables

Run locally:
1. Install Node.js 18 or newer.
2. Open a terminal in this project folder.
3. Run: npm install
4. Set provider credentials as private environment variables.
5. Run: npm start
6. Visit http://localhost:3000

Deployment:
- Push the complete project to a GitHub repository.
- Create a Node.js web service on a host that supports Express.
- Build command: npm install
- Start command: npm start
- Add secrets through the host's private environment-variable settings.

IMPORTANT:
The interface and server scaffold are provided. The /api/generate route intentionally returns a clear not-configured response until you select a video model and implement that provider's current documented endpoint and request schema. Do not assume that adding an API key alone enables generation. Verify model availability, pricing, image input requirements, output URL behavior, and terms with the provider before enabling paid requests.
Never publish API keys in GitHub, HTML, CSS, or browser JavaScript.
