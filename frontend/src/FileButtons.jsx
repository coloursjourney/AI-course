import { useRef } from 'react'
import { fetchBoard, replaceBoard } from './api.js'
import { backupName, download, parseBackup } from './backup.js'

const INVALID = '正しいファイルではないか、読み込めませんでした。今の内容は変えていません。'

export default function FileButtons({ onLoaded, onError }) {
  const input = useRef(null)

  const save = async () => {
    onError('')
    try {
      download(backupName(new Date()), await fetchBoard())
    } catch {
      onError('ファイルに保存できませんでした。データベースとバックエンドが起動しているか確認してください。')
    }
  }

  const load = async (event) => {
    const file = event.target.files[0]
    event.target.value = '' // 同じファイルをもう一度選べるようにする
    if (!file) return
    onError('')
    try {
      const board = parseBackup(await file.text())
      if (!window.confirm('今の内容をファイルの内容に置き換えます。よろしいですか？')) return
      await replaceBoard(board)
      onLoaded()
    } catch {
      onError(INVALID)
    }
  }

  return (
    <div className="file-buttons">
      <button type="button" onClick={save}>ファイルに保存</button>
      <button type="button" onClick={() => input.current.click()}>ファイルから読み込む</button>
      <input ref={input} type="file" accept=".json,application/json" hidden onChange={load} />
    </div>
  )
}
