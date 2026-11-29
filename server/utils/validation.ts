import type { H3Event } from 'h3'
import { z } from 'zod'
import { LIMITS } from '#shared/limits'

function text(error: string, max: number) {
  return z.string({ error }).trim().min(1, { error }).max(max, { error })
}

function integer(error: string, min: number, max: number) {
  return z.number({ error }).int({ error }).min(min, { error }).max(max, { error })
}

const INVALID_BODY = { error: 'Dados inválidos' }

export const sprintBodySchema = z.object({
  name: text(`O nome da sprint deve ter de 1 a ${LIMITS.nameMax} caracteres`, LIMITS.nameMax),
}, INVALID_BODY)

export const memberBodySchema = z.object({
  name: text(`O nome do membro deve ter de 1 a ${LIMITS.nameMax} caracteres`, LIMITS.nameMax),
  capacity: integer(
    `A capacidade deve ser um inteiro de ${LIMITS.capacityMin} a ${LIMITS.capacityMax}`,
    LIMITS.capacityMin,
    LIMITS.capacityMax,
  ),
}, INVALID_BODY)

export const taskBodySchema = z.object({
  title: text(`O título deve ter de 1 a ${LIMITS.titleMax} caracteres`, LIMITS.titleMax),
  effort: integer(
    `O esforço deve ser um inteiro de ${LIMITS.effortMin} a ${LIMITS.effortMax}`,
    LIMITS.effortMin,
    LIMITS.effortMax,
  ),
  impact: integer(
    `O impacto deve ser um inteiro de ${LIMITS.impactMin} a ${LIMITS.impactMax}`,
    LIMITS.impactMin,
    LIMITS.impactMax,
  ),
}, INVALID_BODY)

export async function readValid<T extends z.ZodType>(event: H3Event, schema: T): Promise<z.infer<T>> {
  const body = await readBody(event).catch(() => undefined)
  const result = schema.safeParse(body ?? {})
  if (!result.success) {
    throw createError({ statusCode: 400, message: result.error.issues[0]?.message ?? 'Dados inválidos' })
  }
  return result.data
}

export function readId(event: H3Event, param: string, notFound: string): number {
  const raw = getRouterParam(event, param) ?? ''
  const id = Number(raw)
  if (!/^[1-9]\d*$/.test(raw) || !Number.isSafeInteger(id)) {
    throw createError({ statusCode: 404, message: notFound })
  }
  return id
}
