/*
 * Aurora Words - settings you can change without rebuilding.
 * Save this file, then reload the game with Ctrl+F5 (see "Updating and clearing the cache" in the guide).
 * Every line is optional: delete a line to use its default. A mistake here never stops the game.
 */
window.AURORA_CONFIG = {
  // Start of the names the game uses to save progress in the browser (stars, best scores, the day streak, settings).
  // Several sites or copies of this game on the same domain share one browser storage: give each its own name.
  storagePrefix: 'novaWords',

  // The match edition always plays in English (both players of a match must get the same words), whatever is set here.
  language: 'en',
  languages: ['en', 'de'],

  // Not used by the match edition (there is no menu).
  dailyChallenge: false,

  // Seconds a combo lasts between two found words (2 to 30).
  comboSeconds: 8,
};
/* End of aurora.config.js */
