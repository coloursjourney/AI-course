import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { PRIORITIES } from './constants.js'

// パソコンの今日の日付（YYYY-MM-DD）
function todayKey() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export default function Card({ card, draggable, onEdit, onDelete }) {
  const overdue = card.status !== 'done' && card.dueDate !== '' && card.dueDate < todayKey()
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } =
    useSortable({ id: card.id, disabled: !draggable })
  const style = { transform: CSS.Translate.toString(transform), transition }
  const className = ['card', overdue && 'overdue', draggable && 'draggable', isDragging && 'dragging']
    .filter(Boolean).join(' ')
  // ボタンの操作で、ドラッグが始まらないようにする
  const stop = (event) => event.stopPropagation()

  return (
    <article ref={setNodeRef} style={style} className={className} {...(draggable ? { ...attributes, ...listeners } : {})}>
      <div className="card-title">{overdue && '⚠ '}{card.title}</div>
      {card.description !== '' && <div className="card-description">{card.description}</div>}
      <div className="card-info">
        <span className={`priority ${card.priority}`}>優先：{PRIORITIES[card.priority]}</span>
        {card.dueDate !== '' && `期限：${Number(card.dueDate.slice(5, 7))}/${Number(card.dueDate.slice(8))}`}
      </div>
      <div className="card-buttons">
        <button type="button" onClick={() => onEdit(card)} onPointerDown={stop} onKeyDown={stop}>編集</button>
        <button type="button" onClick={() => onDelete(card)} onPointerDown={stop} onKeyDown={stop}>削除</button>
      </div>
    </article>
  )
}
