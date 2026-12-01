# Nova Bank study prototype

Clickable prototype for the master's thesis "Wie viel Spiel kann sich eine Bank leisten?" (FernFH). Nova Bank is a fictional neobank. The prototype is embedded in the online questionnaire and runs one fixed flow per page.

Live: https://simonkreiter.github.io/nova-bank-study/

## Link for the questionnaire

```
https://simonkreiter.github.io/nova-bank-study/study?flow=<flow>&case=<case>&lang=<de|en>
```

`flow`: trivia, spin, scratch, drop, tour, jackpot. Without `flow` the start page lists all flows.

When a flow ends, the page posts a message to the questionnaire page around it, once automatically and once when "Continue to survey" is tapped:

```js
{ source: 'nova-study', flow, case, done: true, seconds, points, correct, jackpot, trigger: 'auto' | 'button' }
```

No personal data is sent.

## Build

```
npm install
npm run build   # writes docs/, served by GitHub Pages
```

The game mechanics (wheel landing, scratch foil, Plinko board) are adapted from Low6 reward games with permission.
