# FutureVerse — student future guidance

A dark, responsive student career exploration website with animated multi-step onboarding, a rule-based career roadmap, a built-in study companion, optional Google sign-in, and a secure feedback API.

## What works immediately
- Futuristic responsive interface and animated transitions.
- Four-step interest and strengths questionnaire.
- Local rules-based career suggestions and a four-stage action roadmap.
- Built-in study companion with prepared study-planning, topic-breakdown and career-guidance responses.
- Print/save roadmap using the browser print dialog.

## Important: AI scope
This starter version does **not** connect to ChatGPT or any external AI API. Its Study Companion is a transparent, rule-based prototype, not a trained generative AI model. It can be expanded with a separately hosted open-source model that you control, but that requires model selection, server hardware/hosting, safety testing and ongoing maintenance. Do not describe this prototype as a fully trained AI.

## Run the frontend
You can open `index.html` for a visual preview. For module imports and Firebase sign-in, serve it over HTTPS or a local web server (for example VS Code Live Server).

## Enable Google sign-in
1. Create a project at https://console.firebase.google.com/
2. Add a Web App and copy its Firebase config.
3. In Firebase Authentication, enable Google as a sign-in provider.
4. Add your deployed website domain under Authentication → Settings → Authorized domains.
5. Replace the placeholder values in `app.js` under `FIREBASE_CONFIG`.

Google sign-in is optional. Until Firebase is configured, the site remains usable in guest mode. A production site should add database rules and only store student data with clear consent.

## Enable feedback email
The browser must never contain Gmail passwords or SMTP credentials. Deploy `server.js` to a Node.js host:
1. Run `npm install`.
2. Copy `.env.example` to `.env`.
3. Configure SMTP credentials on the server host's secret/environment-variable settings. For Gmail SMTP, use a Google App Password (requires 2-Step Verification); never use your normal Gmail password.
4. Set `ALLOWED_ORIGIN` to the exact deployed frontend origin.
5. Run `npm start` or use the host's Node start command.
6. Set `BACKEND_URL` in `app.js` to the deployed API base URL.

The API validates inputs, limits request size, applies rate limiting and sends messages to `zain07god@gmail.com`. Use a dedicated sending account where possible. Do not commit `.env`.

## Publish the frontend
GitHub Pages can host the static frontend:
1. Create a GitHub repository named `futureverse`.
2. Upload `index.html`, `style.css`, and `app.js` to the repository root.
3. In Settings → Pages, publish from the `main` branch and `/ (root)`.
4. Add the published domain to Firebase's authorized domains if using Google sign-in.
5. Deploy the feedback API separately and set `BACKEND_URL`.

## Before real student use
Add a privacy notice, age-appropriate consent flow, account deletion/data export, secure database rules, moderation and abuse controls. Career recommendations are exploratory suggestions, not guarantees or professional assessments. Avoid collecting sensitive personal data.
