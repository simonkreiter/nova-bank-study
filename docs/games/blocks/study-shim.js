// Nova study: the game runs without a backend. Same match id for everyone, so every participant gets the same
// blocks. With lang=de the game texts are swapped for German when the game data loads.
(function () {
  const url = new URL(location.href)
  if (!url.searchParams.get('matchId')) {
    url.searchParams.set('matchId', 'nova-study')
    url.searchParams.set('at', 'local')
    history.replaceState(null, '', url)
  }
  const german = url.searchParams.get('lang') === 'de'
  const DE = [
    ['Race the timer placing\nBlocks to score big!', 'Setze Blöcke gegen die Zeit\nund sammle Punkte!'],
    ['Finished', 'Fertig'],
    ["Let's Go!", 'Los geht’s!'],
    ['Drag blocks to place \nthem on the grid', 'Ziehe die Blöcke \nauf das Spielfeld'],
    ['Earn extra points for completing \nrows & columns', 'Extrapunkte für volle \nReihen und Spalten'],
    ['Bonus points for Streaks and Combos!', 'Bonuspunkte für Serien und Combos!'],
  ]
  const realFetch = window.fetch.bind(window)
  window.fetch = async (input, init) => {
    const target = typeof input === 'string' ? input : input.url
    if (target.includes('/api/game-state')) {
      if ((init && init.method) === 'POST') return new Response('{}', { status: 200 })
      return new Response('{}', { status: 404 })
    }
    if (target.includes('/api/game-finish')) return new Response('{"success":true}', { status: 200 })
    if (german && /(^|\/)data\.json/.test(target)) {
      let text = await (await realFetch(input, init)).text()
      for (const [en, de] of DE) text = text.split(JSON.stringify(en).slice(1, -1)).join(JSON.stringify(de).slice(1, -1))
      return new Response(text, { status: 200, headers: { 'Content-Type': 'application/json' } })
    }
    return realFetch(input, init)
  }
})()
