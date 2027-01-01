async function send(method, path, body) {
  const response = await fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

export async function fetchBoard() {
  const response = await fetch('/api/board')
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

export const replaceBoard = (board) => send('PUT', '/api/board', board)

export async function deleteCard(id) {
  const response = await fetch(`/api/cards/${id}`, { method: 'DELETE' })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
}

export const addCard = (card) => send('POST', '/api/cards', card)
export const updateCard = (id, card) => send('PUT', `/api/cards/${id}`, card)
export const moveCard = (id, status, position) => send('PUT', `/api/cards/${id}/position`, { status, position })

// 条件に合うカードを取得する。空の条件は送らない
export async function searchCards(conditions, signal) {
  const params = new URLSearchParams(Object.entries(conditions).filter(([, value]) => value !== ''))
  const response = await fetch(`/api/cards?${params}`, { signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}
