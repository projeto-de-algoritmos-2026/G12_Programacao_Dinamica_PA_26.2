import type { DistributionResult, KnapsackItem } from '../types'
import { createKnapsack } from './knapsack'

export const NODE_LIMIT = 500_000

export function distribute(
  items: readonly KnapsackItem[],
  capacities: readonly number[],
  options: { nodeLimit?: number } = {},
): DistributionResult {
  const nodeLimit = options.nodeLimit ?? NODE_LIMIT

  // ordena por peso
  const order = items.map((_, k) => k).sort((a, b) => items[a]!.weight - items[b]!.weight || a - b)
  const s = order.map((k) => items[k]!)
  const n = s.length

  // teto: mochila com a capacidade somada
  const total = capacities.reduce((sum, c) => sum + c, 0)
  const solver = createKnapsack(s, total)
  const ceiling = solver.opt(n, total)
  const ceilingPositions = solver.traceback(n, total).map((i) => i - 1)

  // solução inicial gulosa
  const owner = new Array<number | null>(n).fill(null)
  const initialFree = capacities.slice()
  let best = 0

  const inCeiling = new Set(ceilingPositions)
  const first = [...ceilingPositions].sort((a, b) => s[b]!.weight - s[a]!.weight || a - b)
  const rest = s
    .map((_, k) => k)
    .filter((k) => !inCeiling.has(k))
    .sort((a, b) => s[b]!.value * s[a]!.weight - s[a]!.value * s[b]!.weight || a - b)

  for (const k of [...first, ...rest]) {
    const p = initialFree.findIndex((r) => r >= s[k]!.weight)
    if (p < 0) continue
    initialFree[p]! -= s[k]!.weight
    owner[k] = p
    best += s[k]!.value
  }

  // branch and bound
  let bestOwner = owner.slice()
  const current = new Array<number | null>(n).fill(null)
  const free = capacities.slice()
  let nodes = 0
  let exhausted = false

  function search(i: number, value: number): void {
    if (value > best) {
      best = value
      bestOwner = current.slice()
    }
    if (i === 0 || exhausted || best >= ceiling) return
    if (nodes >= nodeLimit) {
      exhausted = true
      return
    }
    nodes++

    const usable = free.reduce((sum, r) => (r >= s[0]!.weight ? sum + r : sum), 0)
    if (value + solver.opt(i, usable) <= best) return // poda

    const item = s[i - 1]!
    const tried = new Set<number>() // evita testar sobras repetidas
    for (let p = 0; p < free.length; p++) {
      const r = free[p]!
      if (r < item.weight || tried.has(r)) continue
      tried.add(r)
      free[p] = r - item.weight
      current[i - 1] = p
      search(i - 1, value + item.value)
      current[i - 1] = null
      free[p] = r
    }
    search(i - 1, value)
  }

  const largest = Math.max(0, ...capacities)
  const m = s.filter((item) => item.weight <= largest).length
  if (best < ceiling) search(m, 0)

  const assignment = new Array<number | null>(n).fill(null)
  order.forEach((original, k) => {
    assignment[original] = bestOwner[k]!
  })

  return {
    assignment,
    value: best,
    ceilingValue: ceiling,
    ceilingSet: ceilingPositions.map((k) => order[k]!).sort((a, b) => a - b),
    provenOptimal: !exhausted,
    nodesExplored: nodes,
  }
}
