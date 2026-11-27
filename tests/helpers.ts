import type { KnapsackItem } from '../shared/types'

export function randomInt(seed: number): (min: number, max: number) => number {
  let a = seed
  return (min, max) => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return min + Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * (max - min + 1))
  }
}

export function bruteKnapsack(items: readonly KnapsackItem[], capacity: number): number {
  let best = 0
  for (let mask = 0; mask < 1 << items.length; mask++) {
    let value = 0
    let weight = 0
    items.forEach((item, k) => {
      if (mask & (1 << k)) {
        value += item.value
        weight += item.weight
      }
    })
    if (weight <= capacity && value > best) best = value
  }
  return best
}

export function bruteDistribution(items: readonly KnapsackItem[], capacities: readonly number[]): number {
  const free = capacities.slice()
  const visit = (k: number): number => {
    if (k === items.length) return 0
    const { value, weight } = items[k]!
    let best = visit(k + 1)
    for (let p = 0; p < free.length; p++) {
      if (free[p]! < weight) continue
      free[p]! -= weight
      best = Math.max(best, value + visit(k + 1))
      free[p]! += weight
    }
    return best
  }
  return visit(0)
}
