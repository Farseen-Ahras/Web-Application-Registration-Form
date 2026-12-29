# Online Application & Registration Form

A web application built with **HTML5**, **CSS3**, **JavaScript**, **jQuery**, and **PHP** that collects applicant details, validates input on both the client and server, and renders a formatted registration confirmation in the browser on submission.

## Project Structure

- `index.html` — Semantic HTML5 registration form and confirmation view
- `assets/css/styles.css` — Responsive styling, validation states, and print-ready receipt styles
- `assets/js/app.js` — jQuery form validation, sample-data autofill, AJAX submission, and DOM rendering
- `submit.php` — PHP 8+ server-side validation, sanitization, reference ID generation, JSON response (for AJAX) and HTML fallback
- `Dockerfile` & `render.yaml` — Cloud deployment configuration for Render, Railway, or Fly.io

## Run Locally

If PHP is installed:

```bash
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

## Host on a Cloud Platform

### Option 1: Render (Free Docker Web Service)
1. Push this folder to a GitHub repository.
2. In [Render](https://render.com), click **New +** -> **Web Service** (or **Blueprint** to auto-detect `render.yaml`).
3. Connect your GitHub repository; Render will build the `Dockerfile` (`php:8.2-apache`) and give you a live `https://...onrender.com` URL.

### Option 2: Railway / Fly.io
- Deploy directly from the repository using the included `Dockerfile`.

### Option 3: Shared PHP Hosting (InfinityFree, 000webhost, cPanel)
- Upload `index.html`, `submit.php`, and the `assets/` folder to `htdocs/` or `public_html/`.
