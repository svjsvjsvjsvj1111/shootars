# Shootars

A 3D multiplayer sniper game for the browser. Plain HTML, CSS and JavaScript with three.js. There is no build step: the files in this folder are the website.

## 1. Put it on GitHub

1. Go to github.com and press **New repository**. Name it `shootars`, then press **Create repository**.
2. On the empty repository page, press **uploading an existing file**.
3. Open this folder on your computer, select **everything inside it** (not the folder itself) and drag it into the page.
4. Press **Commit changes**.

`index.html` must be at the top level of the repository.

## 2. Put it online with Vercel

1. Go to vercel.com and sign in with GitHub.
2. Press **Add New**, then **Project**, and import `shootars`.
3. Framework preset: **Other**. Leave the build command and output folder empty.
4. Press **Deploy**.

You now have an address that ends in `.vercel.app`. The game works there against bots.

**Your own domain:** in Vercel open the project, then **Settings**, **Domains**, and add your domain. Vercel shows the records to enter at the company where you bought the domain. Use exactly the values it shows. It can take from a few minutes to a day.

## 3. Switch on online play

Inside Claude the game used Claude's own rooms and database. Your website needs its own, and this version is made for Firebase, which has a free plan.

1. Go to console.firebase.google.com and create a project.
2. **Authentication**: press Get started. Under Sign-in method switch on **Anonymous**. Also switch on **Google** if players should keep their progress on every device.
3. **Authentication, Settings, Authorized domains**: add your `.vercel.app` address and your own domain.
4. **Realtime Database**: press Create database, choose the region closest to your players and start in locked mode.
5. In the **Rules** tab of the database, delete what is there, paste everything from `database.rules.json` and press **Publish**.
6. **Project settings, Your apps**: add a web app (`</>`). Firebase shows a block named `firebaseConfig`.
7. Copy its values into `config.js`. If `databaseURL` is missing there, copy it from the top of the Realtime Database page.
8. Commit the change on GitHub. Vercel updates the website by itself.

The values in `config.js` are meant to be public. The rules in step 5 are what protects the data, so do not skip them.

## 4. Make yourself the owner

The owner's browser confirms who owns the 1 of 1 codes, and only the owner gets every item unlocked, with 500,000 coins and 20,000 diamonds. The owner also gets the Creator tag next to their name in every match, and the Genesis weapons and Creator clothes that nobody else can wear. Other players' browsers check the tag against the owner's account, so it cannot be copied. The owner may wear every item, 1 of 1 sets included, and other players see it.

Sign in with Google **before** you copy the ID. Then the role and your progress come back on any device where you use the same Google account.

1. Open your website, then Menu, **Settings**, **Online**. Sign in with Google first if you switched it on. Press **Copy player ID**.
2. In the Realtime Database, on the **Data** tab, add a child at the top level: name `owner`, value your player ID.
3. Reload the game. The Online section now says you are the owner.

Keep your code list private and never add it to GitHub. When a friend uses a code, open the game yourself soon after, so that the code is closed for good.

## Good to know

- **Progress from Claude does not move by itself.** In the version in Claude open Settings, **Copy backup code**, and paste it into Settings on your website. 1 of 1 sets are not in that code. Enter their codes again on the website.
- **Codes start fresh.** The website has its own database, so every 1 of 1 code can be used once more there.
- **Free plan limits.** The free Realtime Database allows 100 players connected at once and a limited amount of data a month. Check the current numbers on Firebase's pricing page and watch the Usage tab.
- **Voice chat** connects players directly. On some mobile or company networks that fails without a paid relay server (TURN). You can add one in `js/vchat.js` at `iceServers`.
- **Cheating.** Each player's own browser works out its shots and coins. That is fine among friends. A public competition would need a server that checks everything.

## Try it on your computer

Browsers block some features when you open `index.html` directly. Start a small server in this folder and open http://localhost:8000 :

    python3 -m http.server 8000

## Where things are

| Path | What it is |
|---|---|
| `config.js` | your Firebase settings |
| `database.rules.json` | who may read and write what |
| `data/items.js` | weapons, wraps, clothes, crates, odds, maps, modes |
| `js/backend.js` | the connection to Firebase |
| `js/main.js` | game loop and controls |
| `img/` | map pictures |
| `audio/` | the voices of the three living snipers |
| `vendor/` | three.js (MIT license) and Firebase (Apache 2.0 license) |
