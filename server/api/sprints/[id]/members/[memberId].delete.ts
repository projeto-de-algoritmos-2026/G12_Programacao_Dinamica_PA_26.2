export default defineEventHandler((event) => {
  const { sprintId, memberId } = readMemberIds(event)
  deleteMember(sprintId, memberId)
  setResponseStatus(event, 204)
  return null
})
