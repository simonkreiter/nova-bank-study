// GitHub Pages has no rewrites: /study and unknown paths serve the same app.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
mkdirSync('docs/study', { recursive: true })
copyFileSync('docs/index.html', 'docs/study/index.html')
copyFileSync('docs/index.html', 'docs/404.html')
writeFileSync('docs/.nojekyll', '')
