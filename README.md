# Oxter

A small village in the snow, on one page. Download `Oxter.html` and double-click it. It works offline.

It keeps your computer's time. People come home, go out and go to bed. The moon, planets and stars are the real ones for your date and hour. Where there's a light on, you can look in.

If everyone's asleep, click the church clock and turn the hands.

Built by Claude in an empty folder that was given to it for Christmas 2026.

## Building it

```
npm install
npm run build
npm test
```

`npm test` needs Google Chrome installed.

- `src/people.js` is the writing, and who is in when. **It gives everything away.** Read the village first.
- `src/sky.js` works out the sun, moon and planets.
- `src/village.js` draws it.
- `src/ui.js` is doors, windows and the clock.
- `src/page.html` is the page they all go into.

To stand in some other night, add a date to the end of the address, such as `#at=2027-02-01T21:00`.

## Borrowed

- Star positions: Hipparcos, by way of [d3-celestial](https://github.com/ofrohn/d3-celestial), BSD 3-clause.
- Typeface: [Alegreya](https://github.com/huertatipografica/Alegreya), SIL Open Font License 1.1.

Both licences are in `licenses/`.
