/**
 * EMOJI_IMAGES
 * -------------------------------------------------------------------------
 * Maps an emoji character to a local image file (e.g. a cropped screenshot
 * taken from a real iPhone). This lets the experiment show the genuine
 * Apple emoji artwork on Windows, instead of Windows' own "Segoe UI Emoji"
 * rendering of the same character.
 *
 * HOW TO USE:
 *   1. On your iPhone, type the emoji large (e.g. in Notes, big font size)
 *      and screenshot it, or screenshot it from the keyboard/Messages.
 *   2. Crop it to a tight square in Photos (Markup > Crop).
 *   3. AirDrop / transfer the PNG to this computer.
 *   4. Save it into:  assets/emoji/
 *      using EXACTLY the filename listed below for that emoji.
 *   5. Reload the page. That's it — no code changes needed.
 *
 * If a file is missing, the app automatically falls back to showing the
 * plain text emoji character (so nothing breaks while you're still
 * collecting screenshots).
 * -------------------------------------------------------------------------
 */

/**
 * EMOTION_ICONS
 * -------------------------------------------------------------------------
 * Used by the "Closest emotional response" button grid (Q3 of the
 * scientific colour task). Maps each button's text label to the real
 * Apple emoji image you provided, so the buttons show the icon instead
 * of (or alongside) the plain word.
 * -------------------------------------------------------------------------
 */
const EMOTION_ICONS = {
  'Joy / Happy':            'assets/emoji/emotion-joy.png',
  'Calm / Content':         'assets/emoji/emotion-calm.png',
  'Excited / Interested':   'assets/emoji/emotion-excited.png',
  'Love / Warmth':          'assets/emoji/emotion-love.png',
  'Sad':                    'assets/emoji/emotion-sad.png',
  'Angry':                  'assets/emoji/emotion-angry.png',
  'Fearful / Anxious':      'assets/emoji/emotion-fearful.png',
  'Disgusted':              'assets/emoji/emotion-disgusted.png',
  'Surprised':              'assets/emoji/emotion-surprised.png',
  'Bored / Tired':          'assets/emoji/emotion-bored.png',
  'No emotion':             'assets/emoji/emotion-none.png',
  'Other':                  'assets/emoji/emotion-other.png'
};

const EMOJI_IMAGES = {
  '😃': 'assets/emoji/emotion-joy.png',        // Happiness / Joy
  '😀': 'assets/emoji/emotion-joy.png',        // Happiness (alt) — used by Face-to-Colour / Colour-to-Face
  '😇': 'assets/emoji/emotion-calm.png',       // Blessed / Innocent / Calm
  '🤩': 'assets/emoji/emotion-excited.png',    // Excited / Amazed
  '🥰': 'assets/emoji/emotion-love.png',       // Love / Adoring
  '😊': 'assets/emoji/emotion-love.png',       // Pleasant (SAM scale max)
  '😥': 'assets/emoji/emotion-sad.png',        // Sadness
  '☹️': 'assets/emoji/emotion-sad.png',        // Sadness (alt) — used by Face-to-Colour / Colour-to-Face
  '😡': 'assets/emoji/emotion-angry.png',      // Anger
  '😠': 'assets/emoji/emotion-angry.png',      // Anger (alt) — used by Face-to-Colour / Colour-to-Face
  '😰': 'assets/emoji/emotion-fearful.png',    // Fear
  '😨': 'assets/emoji/emotion-fearful.png',    // Fear (alt) — used by Face-to-Colour / Colour-to-Face
  '🤢': 'assets/emoji/emotion-disgusted.png',  // Disgust
  '😲': 'assets/emoji/emotion-surprised.png',  // Surprise
  '🥱': 'assets/emoji/emotion-bored.png',      // Tired
  '😴': 'assets/emoji/emotion-bored.png',      // Calm (SAM scale min)
  '😟': 'assets/emoji/emotion-fearful.png',    // Unpleasant (SAM scale min)
  '😐': 'assets/emoji/emotion-none.png',       // Neutral
  '💬': 'assets/emoji/emotion-other.png',      // Comment / Other
  '⚡': 'assets/emoji/emotion-excited.png'     // Excited (SAM scale max)
};

/**
 * Returns HTML for an emoji: an <img> tag if an image file is mapped
 * (and loads successfully), otherwise the plain emoji character.
 *
 * @param {string} emoji      - the emoji character, e.g. '😃'
 * @param {string} className  - CSS class(es) to apply to the element
 * @returns {string} HTML string
 */
function renderEmoji(emoji, className = '') {
  const src = EMOJI_IMAGES[emoji];
  if (src) {
    return `<img src="${src}" alt="${emoji}" class="emoji-img ${className}" onerror="this.outerHTML='<span class=&quot;${className}&quot;>${emoji}</span>';">`;
  }
  return `<span class="${className}">${emoji}</span>`;
}
