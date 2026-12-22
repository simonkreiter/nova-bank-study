# Nova Bank study prototype

Clickable prototype for the master's thesis "Wie viel Spiel kann sich eine Bank leisten?" (FernFH). Nova Bank is a fictional neobank. The prototype is embedded in the online questionnaire and runs one fixed flow per page.

Live: https://simonkreiter.github.io/nova-bank-study/

## Link for the questionnaire

```
https://simonkreiter.github.io/nova-bank-study/study?flow=<flow>&case=<case>&lang=<de|en>
```

`flow`: trivia, spin, words, drop, blocks, tour, jackpot. Without `flow` the start page lists all flows.

When a flow ends, the page posts a message to the questionnaire page around it, once automatically and once when "Continue to survey" is tapped:

```js
{ source: 'nova-study', flow, case, done: true, seconds, points, correct, jackpot, score, attempts, trigger: 'auto' | 'button' }
```

Every game ends with 50 points. In the quiz a wrong or late answer is asked again until it is right, so the reward still depends on right answers; `correct` is the number of questions right on the first try (0 to 3) and `attempts` the number of answers in total. The wheel shows only "50" and "Next time" and always lands on 50. The questionnaire explains the fixed results of the wheel and Nova Drop at the end.

No personal data is sent.

## Build

```
npm install
npm run build   # writes docs/, served by GitHub Pages
```

The game mechanics (wheel landing, scratch foil, Plinko board) are adapted from Low6 reward games with permission.
