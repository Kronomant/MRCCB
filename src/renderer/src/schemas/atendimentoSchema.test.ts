import { describe, expect, it } from 'vitest'
import { atendimentoSchema } from './atendimentoSchema'

describe('valor de roupas', () => {
  const schema = atendimentoSchema.shape.clothesValue
  it('aceita payload antigo, zero e centavos', () => {
    expect(schema.parse(undefined)).toBe(0)
    expect(schema.parse(0)).toBe(0)
    expect(schema.parse(45.75)).toBe(45.75)
  })
  it.each([-0.01, NaN, Infinity, '45.75', null])('rejeita valor inválido %s', (value) => {
    expect(schema.safeParse(value).success).toBe(false)
  })
})
