export interface Member { id: number; name: string; capacity: number }
export interface Task { id: number; title: string; effort: number; impact: number }
export interface SprintSummary {
  id: number; name: string
  memberCount: number; taskCount: number; totalCapacity: number; totalEffort: number
}
export interface SprintDetail { id: number; name: string; members: Member[]; tasks: Task[] }

export interface KnapsackItem { value: number; weight: number }
export interface KnapsackStats { calls: number; computed: number; memoHits: number; baseCases: number }
export type Memo = (number | undefined)[][]
export interface KnapsackResult {
  value: number
  selected: number[]
  weight: number
  stats: KnapsackStats
}

export interface DistributionResult {
  assignment: (number | null)[]
  value: number
  ceilingValue: number
  ceilingSet: number[]
  provenOptimal: boolean
  nodesExplored: number
}
export interface PlanTask extends Task { value: number }
export interface MemberPlan {
  member: Member
  tasks: PlanTask[]
  usedPoints: number
  freePoints: number
  value: number
}
export type OutsideReason = 'too-big' | 'not-selected'
export interface SprintPlan {
  totalCapacity: number
  ceiling: { value: number; effort: number; taskIds: number[] }
  assigned: { value: number; effort: number; taskCount: number }
  members: MemberPlan[]
  outside: { task: PlanTask; reason: OutsideReason }[]
  ceilingPercent: number
  differs: boolean
  provenOptimal: boolean
  nodesExplored: number
}
