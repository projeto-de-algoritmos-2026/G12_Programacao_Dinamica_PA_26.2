export const IMPACT_BANDS = [
  { key: 'high', min: 8, label: 'Impacto 8 a 10' },
  { key: 'mid', min: 4, label: 'Impacto 4 a 7' },
  { key: 'low', min: 1, label: 'Impacto 1 a 3' },
] as const

export function impactStyle(impact: number) {
  const { key } = IMPACT_BANDS.find(b => impact >= b.min) ?? IMPACT_BANDS[2]
  return { background: `var(--impact-${key})`, color: `var(--impact-${key}-ink)` }
}
