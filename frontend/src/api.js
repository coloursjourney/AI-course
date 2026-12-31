// 条件に合うカードを取得する。空の条件は送らない
export async function searchCards(conditions, signal) {
  const params = new URLSearchParams(Object.entries(conditions).filter(([, value]) => value !== ''))
  const response = await fetch(`/api/cards?${params}`, { signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}
