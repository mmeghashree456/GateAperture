# GateAperture

A GATE CSE study workspace with a prep sheet, revision schedule, official PYQ mocks, and a Mistake Book. Bade Bhai provides guided hints based on syllabus notes and mock results.

## Run in VS Code

Install Node.js 24 LTS. Open this folder in VS Code, then run these commands in its terminal.

    npm ci
    npm run dev -- --host 127.0.0.1

Open the local URL printed by Vite. Create a test study profile to save progress locally. The development server uses a local identity and SQLite database. For a local test of the matching-email password reset flow, use preview@example.invalid as the profile email.

Build the Worker and frontend with:

    npm run build

## Use the new features

- Start a mock, answer or flag questions, then choose **Save & exit** on a full-length paper or **Save & pause** on a topic mock. Use **Resume mock** to return to your saved position. A full-length paper keeps its original deadline. An expired attempt can still be scored from its saved answers.
- After submission, save individual misses or all wrong and skipped questions to **Mistake Book**. Add a reason and retry the question. A correct retry moves it to **Resolved**.
- Only one unfinished mock is kept per study profile. Completed and submitted attempts remain in the mock score history.

## Push to GitHub

For an existing GateAperture repository, create a feature branch from your active development branch. Copy these source files into your clone and review any paths that already exist before committing. Keep your existing Git history and use the VS Code Source Control panel to stage, commit, and push.

The archive contains the source, lockfile, database schema, and build scripts. Local databases, generated builds, and environment files are ignored by Git.

## Hosting

The frontend is React, TypeScript, Vite, and Tailwind CSS. The production deployment uses a Cloudflare Worker with a D1 binding named DB. It expects ChatGPT Sites to supply trusted identity headers and handle the ChatGPT sign-in routes. The local identity adapter in scripts/dev-api.mjs is used only by the Vite development server.

The production bundle is generated at dist/server/index.js. The hosting manifest in the source archive contains the D1 binding name. A new ChatGPT Sites deployment requires its own project ID and the SQL migrations in drizzle/. A GitHub push stores the source. It does not deploy the Worker or provision its database.

Question references and official keys come from the GATE releases for 2024–2026. The app links to the original papers and referenced study resources.
