import { PRIORITIES } from './constants.js'

// パソコンの今日の日付（YYYY-MM-DD）
function todayKey() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export default function Card({ card }) {
  const overdue = card.status !== 'done' && card.dueDate !== '' && card.dueDate < todayKey()

  return (
    <article className={overdue ? 'card overdue' : 'card'}>
      <div className="card-title">{overdue && '⚠ '}{card.title}</div>
      <div className="card-info">
        <span className={`priority ${card.priority}`}>優先：{PRIORITIES[card.priority]}</span>
        {card.dueDate !== '' && `期限：${Number(card.dueDate.slice(5, 7))}/${Number(card.dueDate.slice(8))}`}
      </div>
    </article>
  )
}
