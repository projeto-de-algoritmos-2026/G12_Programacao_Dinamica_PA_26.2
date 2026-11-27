import type { KnapsackItem, KnapsackResult, KnapsackStats, Memo } from '../types'

export interface KnapsackSolver {
  opt(i: number, w: number): number
  traceback(i: number, w: number): number[]
  readonly memo: Memo
  readonly stats: KnapsackStats
}

export function createKnapsack(items: readonly KnapsackItem[], capacity: number): KnapsackSolver {
  const memo: Memo = Array.from({ length: items.length + 1 }, () =>
    new Array<number | undefined>(capacity + 1).fill(undefined))
  const stats: KnapsackStats = { calls: 0, computed: 0, memoHits: 0, baseCases: 0 }

  function opt(i: number, w: number): number {
    stats.calls++
    if (i === 0) {
      stats.baseCases++
      return 0
    }
    const known = memo[i]![w]
    if (known !== undefined) {
      stats.memoHits++
      return known
    }

    const { value, weight } = items[i - 1]!
    let result: number
    if (weight > w) {
      result = opt(i - 1, w) // não cabe
    } else {
      const skip = opt(i - 1, w) // pula
      const take = value + opt(i - 1, w - weight) // pega
      result = Math.max(skip, take)
    }

    memo[i]![w] = result
    stats.computed++
    return result
  }

  function traceback(i: number, w: number): number[] {
    const M = (row: number, col: number) => (row === 0 ? 0 : memo[row]![col]!)
    const selected: number[] = []
    for (; i > 0; i--) {
      if (M(i, w) !== M(i - 1, w)) {
        selected.push(i)
        w -= items[i - 1]!.weight
      }
    }
    return selected.reverse()
  }

  return { opt, traceback, memo, stats }
}

export function solveKnapsack(items: readonly KnapsackItem[], capacity: number): KnapsackResult {
  const solver = createKnapsack(items, capacity)
  const value = solver.opt(items.length, capacity)
  const selected = solver.traceback(items.length, capacity)
  const weight = selected.reduce((sum, i) => sum + items[i - 1]!.weight, 0)
  return { value, selected, weight, stats: { ...solver.stats } }
}
