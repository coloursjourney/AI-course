// 列ごとの並び順の選択を、ブラウザに保存する（開き直しても手動の順番が見えるようにする）
// 初期値を手動に変えたため、以前の保存内容は読まないように名前を変えている
const KEY = 'taskBoard.sortModes.v2'
const MODES = ['priority', 'due', 'manual']
const DEFAULTS = { todo: 'manual', doing: 'manual', done: 'manual' }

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
