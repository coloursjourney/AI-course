import { useEffect, useState } from 'react'
import { deleteCard, moveCard, searchCards } from './api.js'
import Board from './Board.jsx'
import CardDialog from './CardDialog.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import FileButtons from './FileButtons.jsx'
import SearchForm from './SearchForm.jsx'

// 移動した後の並びを作る（保存を待たずに画面へ反映する）
function moved(cards, id, { status, position }) {
  const card = cards.find((c) => c.id === id)
  const rest = cards.filter((c) => c.id !== id)
  const before = rest.filter((c) => c.status === status)[position]
  rest.splice(before ? rest.indexOf(before) : rest.length, 0, { ...card, status })
  return rest
}

export default function App() {
  const [conditions, setConditions] = useState({ keyword: '', priority: '' })
  const [cards, setCards] = useState(null) // null は取得前か取得失敗
  const [error, setError] = useState(false)
  const [editing, setEditing] = useState(null) // { card } は編集、{ status } は追加、null は閉じている
  const [moving, setMoving] = useState(false)
  const [deleting, setDeleting] = useState(null) // 削除を確認中のカード
  const [failure, setFailure] = useState('') // 移動や削除に失敗したときの案内

  // 絞り込み中は、表示していないカードとの順番が分からないので動かせない
  const filtered = Object.values(conditions).some((value) => value !== '')

  const reload = () => setConditions((current) => ({ ...current })) // 今の条件で取得し直す

  const saved = () => {
    setEditing(null)
    reload()
  }

  const move = async (id, to) => {
    setCards(moved(cards, id, to))
    setMoving(true)
    setFailure('')
    try {
      await moveCard(id, to.status, to.position)
    } catch {
      setFailure('移動を保存できませんでした。もう一度お試しください。')
    }
    setMoving(false)
    reload() // 失敗した場合も、保存されている並びに戻す
  }

  const remove = async (card) => {
    setDeleting(null)
    setFailure('')
    try {
      await deleteCard(card.id)
    } catch {
      setFailure('削除できませんでした。もう一度お試しください。')
    }
    reload()
  }

  useEffect(() => {
    // 続けて検索したとき、前の結果で上書きしないように中止する
    const controller = new AbortController()
    searchCards(conditions, controller.signal)
      .then((found) => {
        setCards(found)
        setError(false)
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setCards(null)
        setError(true)
      })
    return () => controller.abort()
  }, [conditions])

  return (
    <main>
      <header>
        <h1>タスク管理アプリ</h1>
        <FileButtons onLoaded={reload} onError={setFailure} />
      </header>
      <SearchForm onSearch={setConditions} />
      {error && (
        <p className="error" role="alert">
          カードを取得できませんでした。データベースとバックエンドが起動しているか確認して、もう一度検索してください。
        </p>
      )}
      {failure && <p className="error" role="alert">{failure}</p>}
      {filtered && <p className="note">検索中はカードを移動できません。移動するには「クリア」を押してください。</p>}
      {!error && cards === null && <p>読み込み中…</p>}
      {cards !== null && (
        <Board
          cards={cards}
          draggable={!filtered && !moving}
          onAdd={(status) => setEditing({ status })}
          onEdit={(card) => setEditing({ card })}
          onDelete={setDeleting}
          onMove={move}
        />
      )}
      {deleting && (
        <ConfirmDialog title={deleting.title} onConfirm={() => remove(deleting)} onCancel={() => setDeleting(null)} />
      )}
      {editing && <CardDialog {...editing} onClose={() => setEditing(null)} onSaved={saved} />}
    </main>
  )
}
