// ファイルの名前（taskBoard_YYYYMMDD.json）
export function backupName(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `taskBoard_${date.getFullYear()}${month}${day}.json`
}

// 3つの列がそろっていなければ例外を投げる。各カードの内容はサーバーで確認する
export function parseBackup(text) {
  const data = JSON.parse(text)
  if (!['todo', 'doing', 'done'].every((status) => Array.isArray(data?.[status]))) {
    throw new Error('形式が違います')
  }
  return data
}

export function download(name, data) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
