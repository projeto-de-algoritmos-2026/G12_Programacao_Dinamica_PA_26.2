import type { H3Event } from 'h3'
import { LIMITS } from '#shared/limits'
import type { Member, SprintDetail, SprintSummary, Task } from '#shared/types'

const SPRINT_NOT_FOUND = 'Sprint não encontrada'
const MEMBER_NOT_FOUND = 'Membro não encontrado'
const TASK_NOT_FOUND = 'Tarefa não encontrada'

const SUMMARY = `
SELECT s.id, s.name,
  (SELECT COUNT(*) FROM members m WHERE m.sprint_id = s.id) AS memberCount,
  (SELECT COUNT(*) FROM tasks t WHERE t.sprint_id = s.id) AS taskCount,
  (SELECT COALESCE(SUM(m.capacity), 0) FROM members m WHERE m.sprint_id = s.id) AS totalCapacity,
  (SELECT COALESCE(SUM(t.effort), 0) FROM tasks t WHERE t.sprint_id = s.id) AS totalEffort
FROM sprints s
`

function notFound(message: string) {
  return createError({ statusCode: 404, message })
}

export function readSprintId(event: H3Event): number {
  const id = readId(event, 'id', SPRINT_NOT_FOUND)
  if (!useDb().prepare('SELECT 1 FROM sprints WHERE id = ?').get(id)) throw notFound(SPRINT_NOT_FOUND)
  return id
}

export function readMemberIds(event: H3Event): { sprintId: number, memberId: number } {
  const sprintId = readSprintId(event)
  const memberId = readId(event, 'memberId', MEMBER_NOT_FOUND)
  const found = useDb().prepare('SELECT 1 FROM members WHERE id = ? AND sprint_id = ?').get(memberId, sprintId)
  if (!found) throw notFound(MEMBER_NOT_FOUND)
  return { sprintId, memberId }
}

export function readTaskIds(event: H3Event): { sprintId: number, taskId: number } {
  const sprintId = readSprintId(event)
  const taskId = readId(event, 'taskId', TASK_NOT_FOUND)
  const found = useDb().prepare('SELECT 1 FROM tasks WHERE id = ? AND sprint_id = ?').get(taskId, sprintId)
  if (!found) throw notFound(TASK_NOT_FOUND)
  return { sprintId, taskId }
}

export function listSprints(): SprintSummary[] {
  return useDb().prepare(`${SUMMARY} ORDER BY s.id`).all() as SprintSummary[]
}

function getSummary(id: number): SprintSummary {
  const summary = useDb().prepare(`${SUMMARY} WHERE s.id = ?`).get(id) as SprintSummary | undefined
  if (!summary) throw notFound(SPRINT_NOT_FOUND)
  return summary
}

export function getSprintDetail(id: number): SprintDetail {
  const db = useDb()
  const sprint = db.prepare('SELECT id, name FROM sprints WHERE id = ?').get(id) as
    { id: number, name: string } | undefined
  if (!sprint) throw notFound(SPRINT_NOT_FOUND)
  const members = db.prepare('SELECT id, name, capacity FROM members WHERE sprint_id = ? ORDER BY id').all(id) as Member[]
  const tasks = db.prepare('SELECT id, title, effort, impact FROM tasks WHERE sprint_id = ? ORDER BY id').all(id) as Task[]
  return { ...sprint, members, tasks }
}

export function createSprint(name: string): SprintSummary {
  const { lastInsertRowid } = useDb().prepare('INSERT INTO sprints (name) VALUES (?)').run(name)
  return getSummary(Number(lastInsertRowid))
}

export function renameSprint(id: number, name: string): SprintSummary {
  useDb().prepare('UPDATE sprints SET name = ? WHERE id = ?').run(name, id)
  return getSummary(id)
}

export function deleteSprint(id: number): void {
  useDb().prepare('DELETE FROM sprints WHERE id = ?').run(id)
}

export function createMember(sprintId: number, data: Omit<Member, 'id'>): Member {
  const db = useDb()
  const { memberCount } = getSummary(sprintId)
  if (memberCount >= LIMITS.membersPerSprint) {
    throw createError({
      statusCode: 409,
      message: `A sprint já tem o máximo de ${LIMITS.membersPerSprint} membros`,
    })
  }
  const { lastInsertRowid } = db
    .prepare('INSERT INTO members (sprint_id, name, capacity) VALUES (?, ?, ?)')
    .run(sprintId, data.name, data.capacity)
  return { id: Number(lastInsertRowid), ...data }
}

export function updateMember(sprintId: number, memberId: number, data: Omit<Member, 'id'>): Member {
  const { changes } = useDb()
    .prepare('UPDATE members SET name = ?, capacity = ? WHERE id = ? AND sprint_id = ?')
    .run(data.name, data.capacity, memberId, sprintId)
  if (!changes) throw notFound(MEMBER_NOT_FOUND)
  return { id: memberId, ...data }
}

export function deleteMember(sprintId: number, memberId: number): void {
  useDb().prepare('DELETE FROM members WHERE id = ? AND sprint_id = ?').run(memberId, sprintId)
}

export function createTask(sprintId: number, data: Omit<Task, 'id'>): Task {
  const db = useDb()
  const { taskCount } = getSummary(sprintId)
  if (taskCount >= LIMITS.tasksPerSprint) {
    throw createError({
      statusCode: 409,
      message: `A sprint já tem o máximo de ${LIMITS.tasksPerSprint} tarefas`,
    })
  }
  const { lastInsertRowid } = db
    .prepare('INSERT INTO tasks (sprint_id, title, effort, impact) VALUES (?, ?, ?, ?)')
    .run(sprintId, data.title, data.effort, data.impact)
  return { id: Number(lastInsertRowid), ...data }
}

export function updateTask(sprintId: number, taskId: number, data: Omit<Task, 'id'>): Task {
  const { changes } = useDb()
    .prepare('UPDATE tasks SET title = ?, effort = ?, impact = ? WHERE id = ? AND sprint_id = ?')
    .run(data.title, data.effort, data.impact, taskId, sprintId)
  if (!changes) throw notFound(TASK_NOT_FOUND)
  return { id: taskId, ...data }
}

export function deleteTask(sprintId: number, taskId: number): void {
  useDb().prepare('DELETE FROM tasks WHERE id = ? AND sprint_id = ?').run(taskId, sprintId)
}
