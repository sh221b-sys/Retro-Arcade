# Ben's Retro Arcade

Two original browser games, hosted together. Everything is static HTML, CSS, JavaScript, and local media; no build tools, server, Netlify account, or external game links are needed.

## Publish on GitHub Pages

1. Sign in to GitHub and create a **public** repository named `retro-arcade`. A public repo is required for GitHub Pages on GitHub Free, and its source code will be visible.
2. Extract this ZIP. Upload its **contents** (not the ZIP itself and not an enclosing folder) to the root of the repository. The file `index.html` and the two game directories must all be at the same level. Include `.nojekyll` if your file manager displays it; it is optional for these plain static files.
3. Commit the files to the `main` branch.
4. In the repository, go to **Settings → Pages → Build and deployment**. Set Source to **Deploy from a branch**, choose **main** and **/(root)**, then Save.
5. After deployment, the Pages settings screen displays your public site address. It will normally be `https://YOUR-USERNAME.github.io/retro-arcade/`.
6. Open that address in a private browser window, test both Play Game links and the Back to arcade links, and then share it.

## Games

- ARTILLERY 80: 15-level projectile campaign, quarter-screen travel zones and original synthwave soundtrack.
- PRECISION 80: v1.2 field competition edition.

The game files and sound assets are included. ARTILLERY 80 has fixed 25% movement zones and a new synthwave track; PRECISION 80 is unchanged. The arcade uses local links, so it works at the root of a GitHub Pages project or on another static host.

For official instructions, see https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
