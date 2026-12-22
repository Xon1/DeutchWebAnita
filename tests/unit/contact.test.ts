import { describe, expect, it } from 'vitest'
import { validateContact } from '../../shared/contact'

describe('contact form', () => {
  it('returns the original German validation messages for missing and invalid fields', () => {
    expect(validateContact({ name: '  ', email: 'anita@example', subject: '', message: '\t' })).toEqual({
      name: ['Bitte gib deinen Namen ein.'],
      email: ['Bitte gib eine gültige E-Mail-Adresse ein.'],
      message: ['Bitte schreib eine Nachricht.'],
    })
  })

  it('accepts a blank subject and surrounding whitespace', () => {
    expect(validateContact({ name: ' Anita ', email: ' anita@example.org ', subject: '', message: ' Hallo ' })).toEqual({})
  })
})
