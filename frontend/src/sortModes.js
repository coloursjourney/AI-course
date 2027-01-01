// 列ごとの並び順の選択を、ブラウザに保存する（開き直しても手動の順番が見えるようにする）
const KEY = 'taskBoard.sortModes'
const MODES = ['priority', 'due', 'manual']
const DEFAULTS = { todo: 'priority', doing: 'priority', done: 'priority' }

export function loadSortModes() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return Object.fromEntries(Object.entries(DEFAULTS).map(
      ([status, mode]) => [status, MODES.includes(saved?.[status]) ? saved[status] : mode],
    ))
  } catch {
    return DEFAULTS
  }
}

export function saveSortModes(modes) {
  try {
    localStorage.setItem(KEY, JSON.stringify(modes))
  } catch {
    // 保存できなくても、画面の操作は続けられる
  }
}
