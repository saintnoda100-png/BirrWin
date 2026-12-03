# Birrwin login demo

A responsive, dark sports-inspired login interface branded as **Birrwin**.

## Safety and functionality

This is a front-end demonstration only. It does not imitate or connect to another betting service, send form values to a server, store passwords, or authenticate real users. The sign-in, Google, registration, and password-recovery actions are demo interactions.

Before launching a real account system, implement secure authentication with a backend, password hashing, rate limiting, CSRF protections, secure sessions, and an appropriate privacy policy. Never collect credentials for another service.

## Deploy to Cloudflare Pages using GitHub

1. Create a GitHub repository named `birrwin`.
2. Upload `index.html`, `styles.css`, `script.js`, `_headers`, and this README to the repository root.
3. Sign in to the Cloudflare dashboard.
4. Open **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
5. Authorize GitHub and select the `birrwin` repository.
6. For a plain static site, set:
   - Framework preset: **None**
   - Build command: leave blank
   - Build output directory: `.` (repository root)
7. Select **Save and Deploy**.
8. Cloudflare will provide a free `*.pages.dev` address. Future pushes to the connected GitHub branch deploy automatically.

## Local preview

Open `index.html` in a browser, or run a local static server from this folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.
