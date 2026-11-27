import { describe, expect, it } from 'vitest'
import { distribute } from '../shared/algorithms/distribute'
import type { DistributionResult, KnapsackItem } from '../shared/types'
import { bruteDistribution, bruteKnapsack, randomInt } from './helpers'

const SPLIT_ITEMS = [{ value: 36, weight: 6 }, { value: 16, weight: 4 }]

function expectValid(result: DistributionResult, items: KnapsackItem[], capacities: number[]) {
  expect(result.assignment).toHaveLength(items.length)
  const used = capacities.map(() => 0)
  let value = 0
  result.assignment.forEach((p, k) => {
    if (p === null) return
    expect(p).toBeGreaterThanOrEqual(0)
    expect(p).toBeLessThan(capacities.length)
    used[p]! += items[k]!.weight
    value += items[k]!.value
  })
  used.forEach((u, p) => expect(u).toBeLessThanOrEqual(capacities[p]!))
  expect(value).toBe(result.value)
  expect(result.value).toBeLessThanOrEqual(result.ceilingValue)
  expect(result.ceilingSet).toEqual([...result.ceilingSet].sort((a, b) => a - b))
  expect(result.ceilingSet.reduce((s, k) => s + items[k]!.value, 0)).toBe(result.ceilingValue)
}

describe('distribute', () => {
  it('mostra teto maior que o plano quando a tarefa não cabe em ninguém', () => {
    const result = distribute(SPLIT_ITEMS, [5, 5])
    expect(result).toMatchObject({
      ceilingValue: 52, ceilingSet: [0, 1], value: 16, assignment: [null, 0], provenOptimal: true,
    })
  })

  it('marca como não comprovado quando estoura o limite de nós', () => {
    const result = distribute(SPLIT_ITEMS, [5, 5], { nodeLimit: 0 })
    expect(result).toMatchObject({ value: 16, assignment: [null, 0], provenOptimal: false, nodesExplored: 0 })
  })

  it('atribui tudo quando todas cabem', () => {
    const result = distribute(SPLIT_ITEMS, [6, 4])
    expect(result).toMatchObject({ value: 52, assignment: [0, 1], provenOptimal: true })
  })

  it('trata nada cabe, sem pessoas e sem itens', () => {
    expect(distribute(SPLIT_ITEMS, [3, 3])).toMatchObject({ value: 0, assignment: [null, null], provenOptimal: true })
    expect(distribute(SPLIT_ITEMS, [])).toMatchObject({
      value: 0, ceilingValue: 0, ceilingSet: [], assignment: [null, null], provenOptimal: true,
    })
    expect(distribute([], [5])).toMatchObject({ value: 0, ceilingValue: 0, assignment: [], provenOptimal: true })
  })

  it('é determinístico e não altera a entrada', () => {
    const items = [{ value: 7, weight: 3 }, { value: 7, weight: 3 }, { value: 9, weight: 5 }]
    const copy = structuredClone(items)
    const capacities = [5, 5]
    expect(distribute(items, capacities)).toEqual(distribute(items, capacities))
    expect(items).toEqual(copy)
    expect(capacities).toEqual([5, 5])
  })

  it('bate com a força bruta em instâncias aleatórias (teto e distribuição por pessoa)', () => {
    const rand = randomInt(2)
    let differ = 0
    for (let t = 0; t < 1500; t++) {
      const capacities = Array.from({ length: rand(1, 4) }, () => rand(1, 15))
      const items = Array.from({ length: rand(0, 7) }, () => {
        const weight = rand(1, 12)
        return { weight, value: t % 2 ? rand(1, 50) : weight * rand(1, 10) }
      })
      const result = distribute(items, capacities)
      const total = capacities.reduce((s, c) => s + c, 0)
      expectValid(result, items, capacities)
      expect(result.provenOptimal).toBe(true)
      expect(result.ceilingValue).toBe(bruteKnapsack(items, total))
      expect(result.value).toBe(bruteDistribution(items, capacities))
      if (result.value < result.ceilingValue) differ++
    }
    expect(differ).toBeGreaterThan(0)
  })

  it('continua válido quando o limite de nós interrompe a busca', () => {
    const rand = randomInt(3)
    for (let t = 0; t < 200; t++) {
      const capacities = Array.from({ length: rand(2, 4) }, () => rand(5, 15))
      const items = Array.from({ length: 8 }, () => ({ value: rand(1, 50), weight: rand(2, 12) }))
      const result = distribute(items, capacities, { nodeLimit: 3 })
      expectValid(result, items, capacities)
      expect(result.nodesExplored).toBeLessThanOrEqual(3)
      if (result.provenOptimal) expect(result.value).toBe(bruteDistribution(items, capacities))
    }
  })
})
