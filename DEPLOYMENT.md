# GitHub and Vercel

Repository: https://github.com/kjchung007/kj-portfolio

Import this repository in Vercel. Use the repository root, framework preset **Other**, no install/build command, and output directory **dist**. These settings are also tracked in `vercel.json`. No environment variables are required.

The site uses HTML, CSS, JavaScript and Canvas with locally included artwork. Edit the files in `dist/` directly, run `node check.mjs`, then commit and push to `main`. The connected Vercel project automatically deploys subsequent pushes.

For a local preview, serve `dist/` with a static server, for example `python -m http.server 4173 --directory dist`.

The generated artwork and résumé are included. No license is granted beyond GitHub's normal hosting terms unless the owner adds a license.
