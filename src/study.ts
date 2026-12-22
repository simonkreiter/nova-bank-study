// The link to the questionnaire. SoSci opens /study?flow=…&case=…&lang=de|en in an iframe; when a flow is done
// the prototype posts one message to the page around it, and a second one when the person taps
// "Continue to survey". The message shape is the one the Lovable prototype (v1) used, so the SoSci page
// script stays the same. No personal data is sent.

import type { Lang } from './i18n'

export const FLOWS = ['trivia', 'spin', 'words', 'drop', 'blocks', 'tour', 'jackpot'] as const
export type Flow = (typeof FLOWS)[number]

export type Result = {
  points: number | null
  correct: number | null // quiz: questions right on the first try
  jackpot: 'entered' | 'not_today' | null
  score?: number | null
  attempts?: number | null
}

const params = new URLSearchParams(window.location.search)
// Old survey links still say flow=scratch: the scratch card was replaced by Mystic Words.
const rawFlow = params.get('flow') === 'scratch' ? 'words' : params.get('flow')
export const flow: Flow | null = FLOWS.includes(rawFlow as Flow) ? (rawFlow as Flow) : null
export const caseId = params.get('case') ?? ''
export const lang: Lang = params.get('lang') === 'en' ? 'en' : 'de'

const startedAt = performance.now()

export function post(result: Result, trigger: 'auto' | 'button') {
  const message = {
    source: 'nova-study',
    flow,
    case: caseId,
    done: true,
    seconds: Math.round((performance.now() - startedAt) / 1000),
    points: result.points,
    correct: result.correct,
    jackpot: result.jackpot,
    score: result.score ?? null,
    attempts: result.attempts ?? null,
    trigger,
  }
  if (window.parent !== window) window.parent.postMessage(message, '*')
  return message
}

// A link to the same prototype with other settings, for the flow picker.
export function linkTo(next: Flow, nextLang: Lang) {
  return `${import.meta.env.BASE_URL}study?flow=${next}&case=demo&lang=${nextLang}`
}
