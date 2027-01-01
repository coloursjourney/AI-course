import { closestCorners, DndContext, KeyboardSensor, PointerSensor, useDroppable, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import Card from './Card.jsx'
import { STATUSES } from './constants.js'

function Column({ status, label, cards, draggable, onAdd, onEdit }) {
  // カードがない場所に落としても移動できるように、列も落とし先にする
  const { setNodeRef } = useDroppable({ id: status })

  return (
    <section ref={setNodeRef} className={`column ${status}`}>
      <h2>{label}（{cards.length}件）</h2>
      <SortableContext items={cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
        {cards.map((card) => <Card key={card.id} card={card} draggable={draggable} onEdit={onEdit} />)}
      </SortableContext>
      <button type="button" className="add-button" onClick={() => onAdd(status)}>＋ 追加</button>
    </section>
  )
}

// 落とした場所から、移動先の列と順番（0 が一番上）を求める
function destination(cards, active, over) {
  const card = cards.find((c) => c.id === active.id)
  const overCard = cards.find((c) => c.id === over.id)
  const status = overCard ? overCard.status : over.id
  const column = cards.filter((c) => c.status === status)

  if (!overCard) {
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

  const dragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return
    onMove(active.id, destination(cards, active, over))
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
            draggable={draggable}
            onAdd={onAdd}
            onEdit={onEdit}
          />
        ))}
      </div>
    </DndContext>
  )
}
