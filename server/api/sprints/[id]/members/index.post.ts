export default defineEventHandler(async (event) => {
  const sprintId = readSprintId(event)
  const data = await readValid(event, memberBodySchema)
  const member = createMember(sprintId, data)
  setResponseStatus(event, 201)
  return member
})
