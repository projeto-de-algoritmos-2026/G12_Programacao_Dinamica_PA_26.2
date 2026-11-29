export default defineEventHandler(async (event) => {
  const { name } = await readValid(event, sprintBodySchema)
  setResponseStatus(event, 201)
  return createSprint(name)
})
