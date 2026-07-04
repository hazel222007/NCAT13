# Using real Apple emoji in the experiment (Windows)

Windows can't render Apple's emoji artwork directly — only Apple devices
have the licensed "Apple Color Emoji" font. The workaround built into this
project: drop in your own iPhone screenshots, and the app will display
those images instead of falling back to Windows' emoji font.

## How it works

`js/emoji-images.js` maps each emoji character to an image file in
`assets/emoji/`. Every place in the app that shows an emoji (the
colour-to-face task, face-to-colour task, and the SAM 1-9 scales) now goes
through this same lookup, so you only need to do this once.

If an image file is missing, the app automatically shows the plain text
emoji instead — nothing breaks while you're still collecting screenshots.

## Steps to add your iPhone emoji

1. On your iPhone, open **Notes**, type one emoji, and make the text size
   large (Aa menu → Title, or just paste it big).
2. Take a screenshot.
3. In **Photos**, use Crop (or Markup) to crop tightly to a square around
   just the emoji.
4. Save as PNG (default for iPhone screenshots — don't convert to JPG).
5. Transfer the file to this computer (AirDrop to Mac → copy over, email
   to yourself, iCloud, USB, etc.)
6. Rename it to match the table below and place it in `assets/emoji/`.

| Emoji | Meaning used in app      | Required filename                  |
|-------|---------------------------|-------------------------------------|
| 😃    | Happiness / Joy            | `assets/emoji/smile-big.png`        |
| 😀    | Happiness (alt)            | `assets/emoji/grin.png`             |
| 😇    | Blessed / Innocent         | `assets/emoji/halo.png`             |
| 🤩    | Excited / Amazed           | `assets/emoji/star-struck.png`      |
| 🥰    | Love / Adoring             | `assets/emoji/love.png`             |
| 😊    | Pleasant (SAM max)         | `assets/emoji/smile-soft.png`       |
| 😥    | Sadness                    | `assets/emoji/sad.png`              |
| ☹️    | Sadness (alt)              | `assets/emoji/frown.png`            |
| 😡    | Anger                      | `assets/emoji/angry.png`            |
| 😠    | Anger (alt)                | `assets/emoji/anger-alt.png`        |
| 😰    | Fear                       | `assets/emoji/anxious.png`          |
| 😨    | Fear (alt)                 | `assets/emoji/fear-alt.png`         |
| 🤢    | Disgust                    | `assets/emoji/disgust.png`          |
| 😲    | Surprise                   | `assets/emoji/surprised.png`        |
| 🥱    | Tired                      | `assets/emoji/yawn.png`             |
| 😴    | Calm (SAM min)             | `assets/emoji/sleepy.png`           |
| 😟    | Unpleasant (SAM min)       | `assets/emoji/worried.png`          |
| 😐    | Neutral                    | `assets/emoji/neutral.png`          |
| 💬    | Comment / Other            | `assets/emoji/speech-bubble.png`    |
| ⚡    | Excited (SAM max)          | `assets/emoji/lightning.png`        |

You don't need to fill in every row — only the emoji your experiment
actually uses (check `js/colour-to-face.js`, `js/face-to-colour.js`, and
the `samScale(...)` calls in `js/scientific-task.js` if you want to
double check which ones are live).

## Note on the grayscale filter

The face stimuli currently have `filter: grayscale(100%)` applied in CSS
(`.emoji-face-symbol`) — this looks like an intentional design choice to
remove color as a cue in the task. Your color iPhone screenshots will
still be desaturated by this filter when shown there. If you want the
full-color Apple look instead, remove that filter rule in
`css/association-tasks.css`.

## If you want to add more emoji later

Just add a new line to the `EMOJI_IMAGES` object in `js/emoji-images.js`:

```js
'🙂': 'assets/emoji/slight-smile.png',
```

then drop the matching file into `assets/emoji/`.
