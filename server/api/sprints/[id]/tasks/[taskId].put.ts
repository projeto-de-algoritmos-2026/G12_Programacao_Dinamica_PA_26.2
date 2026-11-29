export default defineEventHandler(async (event) => {
  const { sprintId, taskId } = readTaskIds(event)
  const data = await readValid(event, taskBodySchema)
  return updateTask(sprintId, taskId, data)
})
