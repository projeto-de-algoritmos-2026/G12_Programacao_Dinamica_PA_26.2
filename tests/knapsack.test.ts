import { describe, expect, it } from 'vitest'
import { createKnapsack, solveKnapsack } from '../shared/algorithms/knapsack'
import { bruteKnapsack, randomInt } from './helpers'

const WHITEBOARD_INSTANCE = {
  items: [[1, 1], [6, 2], [18, 5], [22, 6], [28, 7]].map(([value, weight]) => ({ value: value!, weight: weight! })),
  capacity: 11,
}

describe('solveKnapsack', () => {
  it('resolve a instância de referência', () => {
    expect(solveKnapsack(WHITEBOARD_INSTANCE.items, WHITEBOARD_INSTANCE.capacity)).toEqual({
      value: 40,
      selected: [3, 4],
      weight: 11,
      stats: { calls: 35, computed: 19, memoHits: 1, baseCases: 15 },
    })
  })

  it('no empate o item não entra (M[i][w] == M[i-1][w])', () => {
    const items = [{ value: 5, weight: 2 }, { value: 5, weight: 2 }]
    expect(solveKnapsack(items, 2).selected).toEqual([1])
  })

  it('trata capacidade 0, lista vazia e item que não cabe', () => {
    expect(solveKnapsack([{ value: 3, weight: 1 }], 0)).toMatchObject({ value: 0, selected: [], weight: 0 })
    expect(solveKnapsack([], 10)).toMatchObject({ value: 0, selected: [], weight: 0 })
    expect(solveKnapsack([{ value: 9, weight: 11 }], 10)).toMatchObject({ value: 0, selected: [] })
  })

  it('nunca preenche a linha 0 do memo', () => {
    const solver = createKnapsack(WHITEBOARD_INSTANCE.items, 11)
    solver.opt(5, 11)
    expect(solver.memo[0]!.every((v) => v === undefined)).toBe(true)
    expect(solver.memo.flat().filter((v) => v !== undefined)).toHaveLength(19)
  })

  it('bate com a força bruta em instâncias aleatórias', () => {
    const rand = randomInt(1)
    for (let t = 0; t < 500; t++) {
      const items = Array.from({ length: rand(0, 10) }, () => ({ value: rand(1, 50), weight: rand(1, 15) }))
      const capacity = rand(0, 40)
      const result = solveKnapsack(items, capacity)
      const chosen = result.selected.map((i) => items[i - 1]!)
      expect(result.value).toBe(bruteKnapsack(items, capacity))
      expect(chosen.reduce((s, x) => s + x.value, 0)).toBe(result.value)
      expect(chosen.reduce((s, x) => s + x.weight, 0)).toBe(result.weight)
      expect(result.weight).toBeLessThanOrEqual(capacity)
    }
  })
})
