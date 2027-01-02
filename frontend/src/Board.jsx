import { closestCorners, DndContext, KeyboardSensor, PointerSensor, useDroppable, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useEffect, useState } from 'react'
import Card from './Card.jsx'
import { PRIORITIES, STATUSES } from './constants.js'
import { loadSortModes, saveSortModes } from './sortModes.js'

const SORTS = [['priority', '優先順位'], ['due', '期限']]

// 表示用の並び替え（保存している手動の順番は変えない）。期限がないカードは後にする
function sortCards(cards, mode) {
  if (mode === 'manual') return cards
  const rank = (card) => Object.keys(PRIORITIES).indexOf(card.priority)
  const due = (card) => card.dueDate || '9999-99-99'
  const byPriority = (a, b) => rank(a) - rank(b)
  const byDue = (a, b) => due(a).localeCompare(due(b))
  return [...cards].sort(mode === 'due'
    ? (a, b) => byDue(a, b) || byPriority(a, b)
    : (a, b) => byPriority(a, b) || byDue(a, b))
}

// 並び替え中は、ドラッグ中にほかのカードをよけさせない
const keepOrder = () => null

function Column({ status, label, cards, sortMode, draggable, onToggleSort, onAdd, onEdit, onDelete }) {
  // カードがない場所に落としても移動できるように、列も落とし先にする
  const { setNodeRef } = useDroppable({ id: status })
  const shown = sortCards(cards, sortMode)
  const sorted = sortMode !== 'manual'

  return (
    <section ref={setNodeRef} className={`column ${status}`}>
      <h2>{label}（{cards.length}件）</h2>
      <div className="sort-buttons">
        並び順
        {SORTS.map(([mode, text]) => (
          <button key={mode} type="button" aria-pressed={sortMode === mode} onClick={() => onToggleSort(status, mode)}>
            {text}
          </button>
        ))}
      </div>
      <SortableContext items={shown.map((card) => card.id)} strategy={sorted ? keepOrder : verticalListSortingStrategy}>
        {shown.map((card) => (
          <Card key={card.id} card={card} draggable={draggable} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </SortableContext>
      <button type="button" className="add-button" onClick={() => onAdd(status)}>＋ 追加</button>
    </section>
  )
}

// 落とした場所から、移動先の列と順番（0 が一番上）を求める
function destination(cards, sortModes, active, over) {
  const card = cards.find((c) => c.id === active.id)
  const overCard = cards.find((c) => c.id === over.id)
  const status = overCard ? overCard.status : over.id
  const column = cards.filter((c) => c.status === status)

  // 並び替え中の列の中では順番を変えない。別の列から来たカードは、手動の順番の一番下にする
  const sorted = sortModes[status] !== 'manual'
  if (sorted && card.status === status) return null
  if (!overCard || sorted) {
    return { status, position: column.filter((c) => c.id !== card.id).length }
  }
  let position = column.indexOf(overCard)
  // 別の列では、カードの下半分に落としたらその下に入れる
  const dragged = active.rect.current.translated
  if (card.status !== status && dragged && dragged.top > over.rect.top + over.rect.height / 2) position += 1
  return { status, position }
}

export default function Board({ cards, draggable, onAdd, onEdit, onDelete, onMove }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  // 列ごとの並び順。最初は手動（ドラッグで自由に入れ替えられる）
  const [sortModes, setSortModes] = useState(loadSortModes)
  useEffect(() => saveSortModes(sortModes), [sortModes])
  // 押してあるボタンをもう一度押すと、手動の順番に戻る
  const toggleSort = (status, mode) =>
    setSortModes((current) => ({ ...current, [status]: current[status] === mode ? 'manual' : mode }))

  const dragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return
    const to = destination(cards, sortModes, active, over)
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
            sortMode={sortModes[status]}
            draggable={draggable}
            onToggleSort={toggleSort}
            onAdd={onAdd}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </DndContext>
  )
}
