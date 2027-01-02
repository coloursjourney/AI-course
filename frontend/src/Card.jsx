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
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } =
    useSortable({ id: card.id, disabled: !draggable })
  const style = { transform: CSS.Translate.toString(transform), transition }
  const className = ['card', overdue && 'overdue', isDragging && 'dragging'].filter(Boolean).join(' ')

  // マウスや指ではカードのどこからでも、キーボードではつまみから移動を始める
  const { onPointerDown, ...handleListeners } = listeners ?? {}
  // ボタンを押したときは、移動を始めない
  const startDrag = (event) => {
    if (!event.target.closest('button:not(.drag-handle)')) onPointerDown?.(event)
  }

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={draggable ? `${className} movable` : className}
      onPointerDown={startDrag}
    >
      {/* つまみは、カードの中のボタンと入れ子にしない */}
      {draggable && (
        <button
          type="button"
          ref={setActivatorNodeRef}
          className="drag-handle"
          aria-label={`「${card.title}」を移動`}
          {...attributes}
          {...handleListeners}
        >
          ⠿
        </button>
      )}
      <div className="card-title">{overdue && '⚠ '}{card.title}</div>
      {card.description !== '' && <div className="card-description">{card.description}</div>}
      <div className="card-info">
        <span className={`priority ${card.priority}`}>優先：{PRIORITIES[card.priority]}</span>
        {card.dueDate !== '' && `期限：${Number(card.dueDate.slice(5, 7))}/${Number(card.dueDate.slice(8))}`}
      </div>
      <div className="card-buttons">
        <button type="button" onClick={() => onEdit(card)}>編集</button>
        <button type="button" className="delete-button" onClick={() => onDelete(card)}>削除</button>
      </div>
    </article>
  )
}
