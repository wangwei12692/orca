import { describe, expect, it } from 'vitest'
import {
  excerptAgentFailureOutput,
  sanitizeAgentFailureDetail
} from './commit-message-agent-output'

const EMOJI = '\u{1F389}'
// A high surrogate not followed by a low one, or a low surrogate not preceded by a high one.
const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/

describe('excerptAgentFailureOutput', () => {
  it('does not split an astral character at the single-excerpt budget', () => {
    const excerpt = excerptAgentFailureOutput('', `${'a'.repeat(239)}${EMOJI}tail`)

    expect(excerpt).toBe(`${'a'.repeat(239)}…`)
  })

  it('does not split an astral character at the head or tail budgets', () => {
    const head = `${'h'.repeat(99)}${EMOJI}head`
    const tail = `${'t'.repeat(129)}${EMOJI}tail`
    const excerpt = excerptAgentFailureOutput('', `${head}\nsecond\nthird\n${tail}`)

    expect(excerpt).toBe(`${'h'.repeat(99)}… … ${'t'.repeat(129)}…`)
  })

  it('does not keep half of an astral character cut by the scan windows', () => {
    // The head window ends after the high surrogate; the tail window starts at the low surrogate.
    const source = `${'\n'.repeat(8190)}x${EMOJI}${'\n'.repeat(10)}${EMOJI}${'z'.repeat(8191)}`
    const excerpt = excerptAgentFailureOutput('', source)

    expect(excerpt).not.toMatch(LONE_SURROGATE)
    expect(excerpt).toBe(`x … ${'z'.repeat(130)}…`)
  })

  it('keeps ASCII excerpts unchanged', () => {
    expect(excerptAgentFailureOutput('', 'a'.repeat(300))).toBe(`${'a'.repeat(240)}…`)
  })
})

describe('sanitizeAgentFailureDetail', () => {
  it('does not split an astral character at the length cap', () => {
    expect(sanitizeAgentFailureDetail(`${'a'.repeat(239)}${EMOJI}${'b'.repeat(10)}`)).toBe(
      `${'a'.repeat(239)}...`
    )
  })
})
