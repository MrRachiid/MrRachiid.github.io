# HR Beast — Official Google Play Games Website

Static, fast, zero-dependency website for **HR Beast** and its published Android games on Google Play (starting with **Super Sweet Cafe**).

## Features
- **Works anywhere**: Double-click `index.html` to preview locally or upload directly to GitHub Pages, Netlify, Cloudflare Pages, or Firebase Hosting—no Node.js or build step required.
- **Easy to grow**: All games are stored in `js/data.js`. Adding future Google Play games takes less than a minute.
- **EN / FR / AR (RTL)**: Built-in English, French, and Arabic language switcher with automatic Right-to-Left layout.
- **Google Play Ready**: Includes a dedicated `privacy.html` page (COPPA & Google Play Families Policy compliant) that you can link directly in your Google Play Console listing.

## How to Add a New Google Play Game
1. Save the game's banner image inside `assets/images/<your-game-slug>/` (e.g., `feature.jpg`).
2. Open `js/data.js` and add one entry inside `games: [ ... ]`:
```js
{
  id: "my-new-game",
  title: "My New Game",
  image: "assets/images/my-new-game/feature.jpg",
  playUrl: "https://play.google.com/store/apps/details?id=com.hrbeast.mynewgame"
}
```
3. Refresh `index.html`—the new game card and contact dropdown update automatically.

## Free Hosting Options
- **GitHub Pages**: Push this folder to a GitHub repo → *Settings → Pages → Deploy from branch (`main`)*.
- **Netlify Drop**: Drag and drop this entire folder onto [app.netlify.com/drop](https://app.netlify.com/drop).
- **Cloudflare Pages**: Upload the folder as a direct static site deployment.
