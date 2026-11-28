import { describe, expect, it } from 'vitest'
import { buildPlan, taskValue } from '../shared/algorithms/plan'
import { LIMITS } from '../shared/limits'
import type { Member, SprintPlan, Task } from '../shared/types'
import { randomInt } from './helpers'

const MEMBERS: Member[] = ([['Ana', 13], ['Bruno', 11], ['Carla', 8], ['Diego', 5]] as const)
  .map(([name, capacity], k) => ({ id: k + 1, name, capacity }))
const TASKS: Task[] = ([
  ['Checkout com Pix', 13, 10],
  ['Histórico de pedidos', 8, 6],
  ['Notificações por e-mail', 8, 7],
  ['Migrar o banco de dados', 21, 8],
  ['Corrigir erro no login', 3, 9],
  ['Cupom de desconto', 6, 7],
  ['Painel de métricas de vendas', 13, 5],
  ['Busca com filtros', 8, 8],
  ['Modo escuro', 5, 3],
  ['Exportar relatório em CSV', 4, 4],
] as const).map(([title, effort, impact], k) => ({ id: k + 1, title, effort, impact }))

const distribution = (plan: SprintPlan) => plan.members.map((m) => m.tasks.map((t) => t.id))

describe('taskValue', () => {
  it('é sempre E x N', () => {
    expect(taskValue({ effort: 8, impact: 7 })).toBe(56)
  })
})

describe('buildPlan', () => {
  it('sprint de exemplo', () => {
    const plan = buildPlan(MEMBERS, TASKS)
    expect(plan).toMatchObject({ totalCapacity: 37, ceilingPercent: 90, differs: true, provenOptimal: true })
    expect(plan.ceiling.value).toBe(325)
    expect(plan.assigned).toEqual({ value: 293, effort: 36, taskCount: 5 })
    expect(distribution(plan)).toEqual([[1], [5, 8], [3], [10]])
    expect(plan.outside.map((o) => o.task.id)).toEqual([2, 4, 6, 7, 9])
    expect(plan.outside.map((o) => o.reason))
      .toEqual(['not-selected', 'too-big', 'not-selected', 'not-selected', 'not-selected'])
    for (const m of plan.members) {
      expect(m.usedPoints + m.freePoints).toBe(m.member.capacity)
      expect(m.freePoints).toBeGreaterThanOrEqual(0)
      expect(m.value).toBe(m.tasks.reduce((s, t) => s + t.value, 0))
    }
  })

  it('teto do exemplo em E x N usa as tarefas 1, 4 e 5', () => {
    expect(buildPlan(MEMBERS, TASKS).ceiling).toEqual({ value: 325, effort: 37, taskIds: [1, 4, 5] })
  })

  it('sem membros: tudo fica fora e o percentual é 0', () => {
    const plan = buildPlan([], TASKS)
    expect(plan).toMatchObject({ totalCapacity: 0, ceilingPercent: 0, differs: false, members: [] })
    expect(plan.ceiling).toEqual({ value: 0, effort: 0, taskIds: [] })
    expect(plan.outside).toHaveLength(TASKS.length)
    expect(plan.outside.every((o) => o.reason === 'too-big')).toBe(true)
  })

  it('sem tarefas: membros aparecem vazios', () => {
    const plan = buildPlan(MEMBERS, [])
    expect(distribution(plan)).toEqual([[], [], [], []])
    expect(plan).toMatchObject({ ceilingPercent: 0, outside: [], provenOptimal: true })
    expect(plan.assigned).toEqual({ value: 0, effort: 0, taskCount: 0 })
  })

  it('tamanho máximo termina em menos de 3 s', () => {
    const rand = randomInt(4)
    for (const [minE, maxE, minC, maxC] of [[1, 100, 1, 100], [20, 60, 90, 100], [30, 40, 100, 100]] as const) {
      const members = Array.from({ length: LIMITS.membersPerSprint }, (_, k) =>
        ({ id: k + 1, name: `M${k}`, capacity: rand(minC, maxC) }))
      const tasks = Array.from({ length: LIMITS.tasksPerSprint }, (_, k) =>
        ({ id: k + 1, title: `T${k}`, effort: rand(minE, maxE), impact: rand(1, 10) }))
      const start = performance.now()
      const plan = buildPlan(members, tasks)
      expect(performance.now() - start).toBeLessThan(3000)
      expect(plan.assigned.value).toBeLessThanOrEqual(plan.ceiling.value)
      expect(plan.members.every((m) => m.freePoints >= 0)).toBe(true)
      expect(plan.assigned.taskCount + plan.outside.length).toBe(tasks.length)
    }
  }, 20_000)
})
