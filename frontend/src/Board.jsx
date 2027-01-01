import { closestCorners, DndContext, KeyboardSensor, PointerSensor, useDroppable, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useState } from 'react'
import Card from './Card.jsx'
import { PRIORITIES, STATUSES } from './constants.js'

// 表示用の並び替え（保存している手動の順番は変えない）。期限がないカードは後にする
function byPriority(cards) {
  const rank = (card) => Object.keys(PRIORITIES).indexOf(card.priority)
  const due = (card) => card.dueDate || '9999-99-99'
  return [...cards].sort((a, b) => rank(a) - rank(b) || due(a).localeCompare(due(b)))
}

// 並び替え中は、ドラッグ中にほかのカードをよけさせない
const keepOrder = () => null

function Column({ status, label, cards, sorted, draggable, onToggleSort, onAdd, onEdit }) {
  // カードがない場所に落としても移動できるように、列も落とし先にする
  const { setNodeRef } = useDroppable({ id: status })
  const shown = sorted ? byPriority(cards) : cards

  return (
    <section ref={setNodeRef} className={`column ${status}`}>
      <h2>{label}（{cards.length}件）</h2>
      <div className="sort-buttons">
        並び順
        <button type="button" aria-pressed={sorted} onClick={() => onToggleSort(status)}>優先順位</button>
      </div>
      <SortableContext items={shown.map((card) => card.id)} strategy={sorted ? keepOrder : verticalListSortingStrategy}>
        {shown.map((card) => <Card key={card.id} card={card} draggable={draggable} onEdit={onEdit} />)}
      </SortableContext>
      <button type="button" className="add-button" onClick={() => onAdd(status)}>＋ 追加</button>
    </section>
  )
}

// 落とした場所から、移動先の列と順番（0 が一番上）を求める
function destination(cards, sorted, active, over) {
  const card = cards.find((c) => c.id === active.id)
  const overCard = cards.find((c) => c.id === over.id)
  const status = overCard ? overCard.status : over.id
  const column = cards.filter((c) => c.status === status)

  // 優先順位順の列の中では順番を変えない。別の列から来たカードは、手動の順番の一番下にする
  if (sorted[status] && card.status === status) return null
  if (!overCard || sorted[status]) {
    return { status, position: column.filter((c) => c.id !== card.id).length }
  }
  let position = column.indexOf(overCard)
  // 別の列では、カードの下半分に落としたらその下に入れる
  const dragged = active.rect.current.translated
  if (card.status !== status && dragged && dragged.top > over.rect.top + over.rect.height / 2) position += 1
  return { status, position }
}

export default function Board({ cards, draggable, onAdd, onEdit, onMove }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  // 列ごとの並び順。最初は優先順位の高い順
  const [sorted, setSorted] = useState({ todo: true, doing: true, done: true })
  const toggleSort = (status) => setSorted((current) => ({ ...current, [status]: !current[status] }))

  const dragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return
    const to = destination(cards, sorted, active, over)
    if (to) onMove(active.id, to)
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={dragEnd}>
      <div className="board">
        {STATUSES.map(([status, label]) => (
          <Column
            key={status}
            status={status}
            label={label}
            cards={cards.filter((card) => card.status === status)}
            sorted={sorted[status]}
            draggable={draggable}
            onToggleSort={toggleSort}
            onAdd={onAdd}
            onEdit={onEdit}
          />
        ))}
      </div>
    </DndContext>
  )
}
