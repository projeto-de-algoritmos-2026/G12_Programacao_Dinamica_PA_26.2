export default defineEventHandler((event) => {
  deleteSprint(readSprintId(event))
  setResponseStatus(event, 204)
  return null
})
