const SPRINT_NAME = 'Sprint de exemplo: loja virtual'

const MEMBERS: [string, number][] = [
  ['Ana', 13],
  ['Bruno', 11],
  ['Carla', 8],
  ['Diego', 5],
]

const TASKS: [string, number, number][] = [
  ['Checkout com Pix', 13, 10],
  ['Histórico de pedidos', 8, 6],
  ['Notificações por e-mail', 8, 7],
  ['Migrar o banco de dados', 21, 8],
  ['Corrigir erro no login', 3, 9],
  ['Cupom de desconto', 6, 7],
  ['Painel de métricas de vendas', 13, 5],
  ['Busca com filtros', 8, 8],
  ['Modo escuro', 5, 3],
  ['Exportar relatório em CSV', 4, 4],
]

export default defineNitroPlugin(() => {
  const db = useDb()

  db.transaction(() => {
    if (db.pragma('user_version', { simple: true }) !== 0) return

    const sprintId = db.prepare('INSERT INTO sprints (name) VALUES (?)').run(SPRINT_NAME).lastInsertRowid
    const insertMember = db.prepare('INSERT INTO members (sprint_id, name, capacity) VALUES (?, ?, ?)')
    const insertTask = db.prepare('INSERT INTO tasks (sprint_id, title, effort, impact) VALUES (?, ?, ?, ?)')
    for (const [name, capacity] of MEMBERS) insertMember.run(sprintId, name, capacity)
    for (const [title, effort, impact] of TASKS) insertTask.run(sprintId, title, effort, impact)

    db.pragma('user_version = 1')
  })()
})
