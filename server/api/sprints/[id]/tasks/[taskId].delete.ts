export default defineEventHandler((event) => {
  const { sprintId, taskId } = readTaskIds(event)
  deleteTask(sprintId, taskId)
  setResponseStatus(event, 204)
  return null
})
