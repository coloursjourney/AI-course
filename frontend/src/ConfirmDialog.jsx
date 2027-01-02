import { useEffect, useRef } from 'react'

// 削除の前の確認。Esc キーでも取り消せる
export default function ConfirmDialog({ title, onConfirm, onCancel }) {
  const dialog = useRef(null)

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  return (
    <dialog ref={dialog} onClose={onCancel} aria-labelledby="confirm-title">
      <h2 id="confirm-title">このカードを削除しますか？</h2>
      <p className="confirm-target">「{title}」</p>
      <p className="note">削除すると元に戻せません。</p>
      <div className="dialog-buttons">
        {/* 誤って削除しないように、最初は「キャンセル」を選んでおく */}
        <button type="button" autoFocus onClick={onCancel}>キャンセル</button>
        <button type="button" className="danger" onClick={onConfirm}>削除する</button>
      </div>
    </dialog>
  )
}
