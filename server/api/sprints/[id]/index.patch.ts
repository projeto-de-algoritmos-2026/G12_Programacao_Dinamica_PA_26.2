export default defineEventHandler(async (event) => {
  const id = readSprintId(event)
  const { name } = await readValid(event, sprintBodySchema)
  return renameSprint(id, name)
})
