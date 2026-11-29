export default defineEventHandler(async (event) => {
  const { sprintId, memberId } = readMemberIds(event)
  const data = await readValid(event, memberBodySchema)
  return updateMember(sprintId, memberId, data)
})
