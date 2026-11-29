import { buildPlan } from '#shared/algorithms/plan'

export default defineEventHandler((event) => {
  const { members, tasks } = getSprintDetail(readSprintId(event))
  return buildPlan(members, tasks)
})
