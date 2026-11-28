import type { Member, PlanTask, SprintPlan, Task } from '../types'
import { distribute } from './distribute'

export function taskValue(task: Pick<Task, 'effort' | 'impact'>): number {
  return task.effort * task.impact
}

export function buildPlan(
  members: readonly Member[],
  tasks: readonly Task[],
  options?: { nodeLimit?: number },
): SprintPlan {
  const planTasks: PlanTask[] = tasks.map((task) => ({ ...task, value: taskValue(task) }))
  const capacities = members.map((m) => m.capacity)
  const result = distribute(
    planTasks.map((t) => ({ value: t.value, weight: t.effort })),
    capacities,
    options,
  )

  const sumEffort = (list: readonly PlanTask[]) => list.reduce((sum, t) => sum + t.effort, 0)
  const ceilingTasks = result.ceilingSet.map((k) => planTasks[k]!)
  const assignedTasks = planTasks.filter((_, k) => result.assignment[k] !== null)
  const largest = Math.max(0, ...capacities)

  return {
    totalCapacity: capacities.reduce((sum, c) => sum + c, 0),
    ceiling: {
      value: result.ceilingValue,
      effort: sumEffort(ceilingTasks),
      taskIds: ceilingTasks.map((t) => t.id).sort((a, b) => a - b),
    },
    assigned: { value: result.value, effort: sumEffort(assignedTasks), taskCount: assignedTasks.length },
    members: members.map((member, p) => {
      const own = planTasks.filter((_, k) => result.assignment[k] === p)
      const usedPoints = sumEffort(own)
      return {
        member,
        tasks: own,
        usedPoints,
        freePoints: member.capacity - usedPoints,
        value: own.reduce((sum, t) => sum + t.value, 0),
      }
    }),
    outside: planTasks
      .filter((_, k) => result.assignment[k] === null)
      .map((task) => ({ task, reason: task.effort > largest ? 'too-big' as const : 'not-selected' as const })),
    ceilingPercent: result.ceilingValue === 0 ? 0 : Math.floor((result.value * 100) / result.ceilingValue),
    differs: result.value < result.ceilingValue,
    provenOptimal: result.provenOptimal,
    nodesExplored: result.nodesExplored,
  }
}
