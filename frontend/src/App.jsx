import { useEffect, useState } from 'react'
import { searchCards } from './api.js'
import Board from './Board.jsx'
import CardDialog from './CardDialog.jsx'
import SearchForm from './SearchForm.jsx'

export default function App() {
  const [conditions, setConditions] = useState({ keyword: '', status: '', priority: '' })
  const [cards, setCards] = useState(null) // null は取得前か取得失敗
  const [error, setError] = useState(false)
  const [adding, setAdding] = useState(null) // 追加先の列。null は入力画面を閉じている

  const saved = () => {
    setAdding(null)
    setConditions({ ...conditions }) // 今の条件で取得し直す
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
      <h1>タスク管理アプリ</h1>
      <SearchForm onSearch={setConditions} />
      {error && (
        <p className="error" role="alert">
          カードを取得できませんでした。データベースとバックエンドが起動しているか確認して、もう一度検索してください。
        </p>
      )}
      {!error && cards === null && <p>読み込み中…</p>}
      {cards !== null && <Board cards={cards} onAdd={setAdding} />}
      {adding && <CardDialog status={adding} onClose={() => setAdding(null)} onSaved={saved} />}
    </main>
  )
}
