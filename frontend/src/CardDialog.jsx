import { useEffect, useRef, useState } from 'react'
import { addCard, updateCard } from './api.js'
import { PRIORITIES, STATUSES } from './constants.js'

const EMPTY = { title: '', description: '', priority: 'mid', dueDate: '' }

// card があれば編集、なければ status の列への追加
export default function CardDialog({ card, status, onClose, onSaved }) {
  const dialog = useRef(null)
  const [values, setValues] = useState(() => (card
    ? { title: card.title, description: card.description, priority: card.priority, dueDate: card.dueDate }
    : EMPTY))
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  const change = (event) => setValues({ ...values, [event.target.name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    const title = values.title.trim()
    if (!title) {
      setMessage('タスク名を入力してください')
      return
    }
    setSaving(true)
    setMessage('')
    try {
      if (card) await updateCard(card.id, { ...values, title })
      else await addCard({ ...values, title, status })
      onSaved()
    } catch {
      // 入力した内容は残して、もう一度保存できるようにする
      setMessage('保存できませんでした。データベースとバックエンドが起動しているか確認してください。')
      setSaving(false)
    }
  }

  const label = STATUSES.find(([value]) => value === (card?.status ?? status))[1]

  return (
    <dialog ref={dialog} onClose={onClose}>
      <form onSubmit={submit}>
        <h2>{card ? 'カードの編集' : 'カードの追加'}（{label}）</h2>
        <label>
          タスク名（必須）
          <input type="text" name="title" value={values.title} onChange={change} />
        </label>
        <label>
          説明
          <textarea name="description" rows="4" value={values.description} onChange={change} />
        </label>
        <label>
          優先順位
          <select name="priority" value={values.priority} onChange={change}>
            {Object.entries(PRIORITIES).map(([value, text]) => (
              <option key={value} value={value}>{text}</option>
            ))}
          </select>
        </label>
        <label>
          期限
          <input type="date" name="dueDate" value={values.dueDate} onChange={change} />
        </label>
        {message && <p className="error" role="alert">{message}</p>}
        <div className="dialog-buttons">
          <button type="submit" className="primary" disabled={saving}>保存</button>
          <button type="button" onClick={onClose}>キャンセル</button>
        </div>
      </form>
    </dialog>
  )
}
