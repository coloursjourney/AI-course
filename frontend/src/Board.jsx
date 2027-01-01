import Card from './Card.jsx'
import { STATUSES } from './constants.js'

export default function Board({ cards, onAdd }) {
  return (
    <div className="board">
      {STATUSES.map(([status, label]) => {
        const column = cards.filter((card) => card.status === status)
        return (
          <section key={status} className={`column ${status}`}>
            <h2>{label}（{column.length}件）</h2>
            {column.map((card) => <Card key={card.id} card={card} />)}
            <button type="button" className="add-button" onClick={() => onAdd(status)}>＋ 追加</button>
          </section>
        )
      })}
    </div>
  )
}
