# Cole Horning: Portfolio Website

A hand-built site with no subscriptions. It's plain HTML, CSS and JavaScript, so it runs free on GitHub Pages.

## What's in this folder
| File / folder | What it is |
|---|---|
| `index.html` | The page itself (all the text: hero, about, timeline, contact) |
| `styles.css` | Colors, fonts, layout |
| `app.js` | The interactions (3D ring, hover previews, viewfinder, film strip) |
| `data.js` | Your projects, films and which photos go where. Generated, but safe to edit. |
| `img/` | All photos, optimized as `.webp` (`00.webp` = full size, `00_t.webp` = small preview) |
| `fonts/` | The site's fonts (Anton, Instrument Serif, Inter, JetBrains Mono) |
| `og.jpg` | The preview image that shows when someone shares your link |

## Common edits

**Change text** (bio, timeline, contact): open `index.html` and edit the words directly.

**Add a YouTube video to the Film section:** in `data.js`, find the film entry and paste the video's ID
(the part after `youtu.be/` or `watch?v=`) between the quotes in `"yt":""`.
Example: `https://youtu.be/QLouMGG-VYk` gives the ID `QLouMGG-VYk`.

**Google Drive video:** put the file ID (the long code in the share link) in `"drive":""`
and set the file's sharing to "Anyone with the link." For the most reliable playback,
upload it to YouTube (unlisted is fine) and use `yt` instead.

**Change a project's text:** in `data.js`, search for the project title and edit `desc`, `client`, `year` and so on.

**Add new photos or projects:** easiest is to ask Claude. It will optimize the images and add them for you.

## Hosting on GitHub Pages (free)
1. Create a free account at github.com.
2. Click **New repository**, name it `yourusername.github.io` (for example `colehorning.github.io`), set it to Public, and create it.
3. Click **uploading an existing file**, drag in everything inside this folder (not the folder itself), and click **Commit changes**.
4. Go to **Settings → Pages** and make sure the source is the `main` branch and `/ (root)`.
5. In a minute or two the site is live at `https://yourusername.github.io`.

**After it's live:** open `index.html` and change `og.jpg` in the two `og:image` / `twitter:image` lines to the full address, e.g. `https://colehorning.github.io/og.jpg`, so link previews show your image everywhere.

Optional: buy a domain such as colehorning.com (about $10–20 a year) and connect it under **Settings → Pages → Custom domain**.
