# دعوة زفاف أحمد وإيمان

Static site: `index.html`, `style.css`, `script.js`, `assets/`. No build step.

## Edit before publishing
1. **script.js → CONFIG**
   - `whatsappNumber`: digits only, international format, e.g. `'96891234567'`. If you leave it empty, the RSVP section stays hidden.
2. **index.html → `SITE_URL`** (it appears 3 times in the `<head>`): replace it with your final address, ending with `/`.
   Example: `https://your-username.github.io/wedding/`. WhatsApp needs this full URL to show the preview image.
3. Optional: put a licensed `assets/music.mp3` in the folder. It's only used if the YouTube video can't play.

## Deploy to GitHub Pages
1. Create a new **public** repo on github.com, for example `wedding`.
2. In the repo, go to **Add file → Upload files** and drag in the *contents* of this folder (index.html, style.css, script.js, assets/). Then click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, choose **Source: Deploy from a branch**, **Branch: main**, folder **/ (root)**, and click **Save**.
4. After 1–2 minutes the site is live at `https://<username>.github.io/wedding/`.
5. If you haven't set `SITE_URL` yet, edit `index.html` on GitHub (pencil icon), replace it, and commit.
6. Check the preview at https://developers.facebook.com/tools/debug/ (paste the URL and click "Scrape Again"). WhatsApp caches previews, so test by sending the link in a new chat.

## Netlify alternative
Go to app.netlify.com/drop and drag the folder in. Then set `SITE_URL` to the netlify.app address and drag the folder in again.
