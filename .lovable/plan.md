# OptCount prototype implementation steps

## Step 1
1. Create public/site/index.html, check.html, check-report.html and journey.html.
2. Create public/site/assets/site.css and add local font, logo and icon files.
3. Link the four screens with relative .html paths; send unfinished destinations to journey.html.
4. Add public/site/.nojekyll and noindex to each screen.
5. Make the preview entry redirect to /site/index.html.
6. Add .github/workflows/deploy-pages.yml to deploy only public/site/ from main without building; fail if index.html is missing.
7. Check mobile layout, accessibility and navigation, then stop for review.

## Step 2, after separate approval
1. Create signup.html, setup-banner.html, setup-install.html, setup-done.html and day-30.html.
2. Connect completed screens and check the complete first journey.
3. Stop for review.

## Step 3, after separate approval
1. Create move.html, pricing.html, tested.html, support.html, support-reply.html and leave.html.
2. Complete journey.html and connect all four paths.
3. Check links, consistent example data, local assets, absence of scripts and narrow-screen layout.
4. Stop for review.

## Optional, after separate approval
1. Create public/site/ro/index.html.
2. Add language links and check relative paths.

## Technical checks
1. Verify GitHub Pages deployment settings and available workflow mechanism before publishing.
2. Keep the prototype screens independent from the preview framework.
3. Keep private briefing material out of repository files and deployment output.