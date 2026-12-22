# Two Telescopes

A journey with Hubble and Roman, in one sideways scroll. Designed by Juliana Holly.

Everything the website needs is in the `site` folder. There is nothing to install or build.

## See it on your computer

Open a terminal in this folder and run `python3 -m http.server 8000 --directory site`, then go to http://localhost:8000. Opening `index.html` with a double click will not work, because browsers block 3D files that way.

## Other visitors

Other people appear as astronauts through [Ably](https://ably.com). `netlify/functions/crew-pass.mjs` gives each visitor a one-hour pass. It needs one private setting in Netlify, `ABLY_API_KEY`. Never put the key in this project. Without it, the site works the same, only without other visitors. Add `?preview` to the address to see pretend visitors.

## Credits

Models, maps, pictures and facts come mainly from NASA and its partners. NASA does not endorse this piece. The full list is on the site under "Credits and sources".

3D: [three.js](https://threejs.org), MIT licence. Live positions: Ably's device library (`@ably/pubsub-device` 3.4.1), Apache 2.0 licence. Typeface: Sora, SIL Open Font License. The licences are included next to their files.
