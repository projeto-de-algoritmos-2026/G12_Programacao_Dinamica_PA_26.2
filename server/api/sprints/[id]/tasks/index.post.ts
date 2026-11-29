export default defineEventHandler(async (event) => {
  const sprintId = readSprintId(event)
  const data = await readValid(event, taskBodySchema)
  const task = createTask(sprintId, data)
  setResponseStatus(event, 201)
  return task
})
