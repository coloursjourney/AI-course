'use strict';

const STATUSES = [['todo', '未着手'], ['doing', '作業中'], ['done', '完了']];
const WEEKDAYS = ['月', '火', '水', '木', '金', '土', '日'];

// ---- 日付（YYYY-MM-DD の文字列で扱う） ----
function toKey(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function mondayOf(date) {
  return addDays(date, -((date.getDay() + 6) % 7));
}

const shortDate = (key) => `${Number(key.slice(5, 7))}/${Number(key.slice(8))}`;

// ---- データ（データ設計と同じ形） ----
// 本番のデータ（taskBoard）と混ざらないように、試作品は別のキーを使う
const STORAGE_KEY = 'taskBoardPrototype';

// 正しい形でなければ例外を投げる
function parseData(text) {
  const data = JSON.parse(text);
  const ids = new Set();
  for (const [status] of STATUSES) {
    if (!Array.isArray(data?.[status])) throw new Error('形式が違います');
    for (const c of data[status]) {
      const ok = c && typeof c.id === 'string' && c.id !== '' && !ids.has(c.id)
        && typeof c.title === 'string' && c.title.trim() !== ''
        && typeof c.description === 'string'
        && typeof c.dueDate === 'string' && /^(\d{4}-\d{2}-\d{2})?$/.test(c.dueDate);
      if (!ok) throw new Error('カードの形式が違います');
      ids.add(c.id);
    }
  }
  return { todo: data.todo, doing: data.doing, done: data.done };
}
function sampleData(today) {
  const day = (n) => toKey(addDays(mondayOf(today), n));
  const card = (id, title, description, dueDate) => ({ id, title, description, dueDate });
  return {
    todo: [card('1', '資料を作る', '発表用のスライドを作る', day(2)), card('2', '読書', '', '')],
    doing: [card('3', '本を返す', '図書館へ返却する', day(-3))],
    done: [card('4', '部屋の掃除', '', day(1))],
  };
}

const isOverdue = (card, status, todayKey) =>
  status !== 'done' && card.dueDate !== '' && card.dueDate < todayKey;

// カードが入る列。''＝期限なし、'past'＝前の週の期限切れ、null＝この週には出さない
function columnOf(card, status, dayKeys, todayKey) {
  if (card.dueDate === '') return '';
  if (dayKeys.includes(card.dueDate)) return card.dueDate;
  if (card.dueDate < dayKeys[0] && isOverdue(card, status, todayKey)) return 'past';
  return null;
}

function findCard(data, id) {
  for (const [status] of STATUSES) {
    const index = data[status].findIndex((c) => c.id === id);
    if (index >= 0) return { status, index, card: data[status][index] };
  }
  return null;
}

// beforeId のカードの前へ移動する。null なら末尾へ
function moveCard(data, id, status, dueDate, beforeId) {
  const found = findCard(data, id);
  if (!found || id === beforeId) return;
  data[found.status].splice(found.index, 1);
  found.card.dueDate = dueDate;
  const list = data[status];
  const index = list.findIndex((c) => c.id === beforeId);
  list.splice(index < 0 ? list.length : index, 0, found.card);
}

// ---- 画面 ----
function start() {
  const $ = (id) => document.getElementById(id);
  let data = sampleData(new Date());
  let canSave = true; // 保存データが壊れているときは上書きしない
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) data = parseData(saved);
  } catch {
    canSave = false;
    alert('保存データを読み込めません。データを残すため、自動保存を止めます。');
  }

  function save() {
    if (!canSave) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      alert('ブラウザに保存できませんでした。「ファイルに保存」で控えを取ってください。');
    }
  }

  function changed() {
    save();
    render();
  }
  let weekStart = mondayOf(new Date());
  let editing = null; // { id } は編集、{ status } は追加

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text; // 文字はHTMLとして実行しない
    return node;
  }

  function button(text, onClick, className) {
    const node = el('button', className, text);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  }

  function openDialog(target, values) {
    editing = target;
    $('dialog-title').textContent = target.id ? 'カードの編集' : 'カードの追加';
    $('input-title').value = values.title;
    $('input-description').value = values.description;
    $('input-due').value = values.dueDate;
    $('title-error').hidden = true;
    $('card-dialog').showModal();
  }

  function cardElement(card, status, column, todayKey) {
    const overdue = isOverdue(card, status, todayKey);
    const node = el('div', overdue ? 'card overdue' : 'card');
    node.draggable = true;
    node.dataset.id = card.id;
    node.append(el('div', 'card-title', (overdue ? '⚠ ' : '') + card.title));
    if (column === 'past') node.append(el('div', 'card-due', shortDate(card.dueDate)));
    const buttons = el('div', 'card-buttons');
    buttons.append(
      button('編集', () => openDialog({ id: card.id }, card)),
      button('削除', () => {
        if (!confirm('このカードを削除しますか？')) return;
        const found = findCard(data, card.id);
        data[found.status].splice(found.index, 1);
        changed();
      }),
    );
    node.append(buttons);
    node.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', card.id);
      node.classList.add('dragging');
    });
    node.addEventListener('dragend', () => node.classList.remove('dragging'));
    return node;
  }

  function cellElement(status, column, dayKeys, todayKey) {
    const td = el('td', column === todayKey ? 'today' : '');
    const body = el('div', 'cell-body');
    const cards = data[status].filter((c) => columnOf(c, status, dayKeys, todayKey) === column);
    cards.forEach((c) => body.append(cardElement(c, status, column, todayKey)));
    td.append(body);

    if (column === 'past') { // 追加と移動先の指定はできない
      if (cards.length === 0) body.append(el('div', 'none', '―'));
      return td;
    }

    body.append(button('＋', () => openDialog({ status }, { title: '', description: '', dueDate: column }), 'add-button'));
    td.addEventListener('dragover', (e) => {
      e.preventDefault();
      td.classList.add('drop-over');
    });
    td.addEventListener('dragleave', (e) => {
      if (!td.contains(e.relatedTarget)) td.classList.remove('drop-over');
    });
    td.addEventListener('drop', (e) => {
      e.preventDefault();
      td.classList.remove('drop-over');
      const id = e.dataTransfer.getData('text/plain');
      // 落とした位置より下にある最初のカードの前に入れる
      const before = [...body.querySelectorAll('.card')].find((n) => {
        const rect = n.getBoundingClientRect();
        return n.dataset.id !== id && e.clientY < rect.top + rect.height / 2;
      });
      moveCard(data, id, status, column, before ? before.dataset.id : null);
      changed();
    });
    return td;
  }

  function render() {
    const todayKey = toKey(new Date());
    const dayKeys = WEEKDAYS.map((_, i) => toKey(addDays(weekStart, i)));
    const first = dayKeys[0];
    const last = dayKeys[6];
    $('week-label').textContent =
      `${first.replaceAll('-', '/')}（月）〜 ${last.replaceAll('-', '/')}（日）`;

    const headRow = el('tr');
    headRow.append(el('th', '', '状態'), el('th', '', '前の週の期限切れ'));
    dayKeys.forEach((key, i) => {
      headRow.append(el('th', key === todayKey ? 'today' : '', `${WEEKDAYS[i]} ${shortDate(key)}`));
    });
    headRow.append(el('th', '', '期限なし'));
    const thead = el('thead');
    thead.append(headRow);

    const tbody = el('tbody');
    STATUSES.forEach(([status, label]) => {
      const row = el('tr');
      row.append(el('th', '', label));
      ['past', ...dayKeys, ''].forEach((column) => row.append(cellElement(status, column, dayKeys, todayKey)));
      tbody.append(row);
    });
    $('board').replaceChildren(thead, tbody);
  }

  $('card-form').addEventListener('submit', (e) => {
    const title = $('input-title').value.trim();
    if (!title) {
      e.preventDefault();
      $('title-error').hidden = false;
      return;
    }
    const values = { title, description: $('input-description').value, dueDate: $('input-due').value };
    if (editing.id) Object.assign(findCard(data, editing.id).card, values);
    else data[editing.status].push({ id: String(Date.now()), ...values });
    changed();
  });
  $('cancel').addEventListener('click', () => $('card-dialog').close());

  const showWeek = (monday) => { weekStart = monday; render(); };
  $('prev-week').addEventListener('click', () => showWeek(addDays(weekStart, -7)));
  $('this-week').addEventListener('click', () => showWeek(mondayOf(new Date())));
  $('next-week').addEventListener('click', () => showWeek(addDays(weekStart, 7)));
  $('save-file').addEventListener('click', () => {
    const link = el('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    link.download = `taskBoard_${toKey(new Date()).replaceAll('-', '')}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
  $('load-file').addEventListener('click', () => $('file-input').click());
  $('file-input').addEventListener('change', async () => {
    const file = $('file-input').files[0];
    $('file-input').value = ''; // 同じファイルをもう一度選べるようにする
    if (!file) return;
    let loaded;
    try {
      loaded = parseData(await file.text());
    } catch {
      alert('正しいファイルではありません。今の内容は変えていません。');
      return;
    }
    if (!confirm('今の内容をファイルの内容に置き換えます。よろしいですか？')) return;
    data = loaded;
    canSave = true;
    changed();
  });

  render();
}

if (typeof document !== 'undefined') start();
else module.exports = { toKey, addDays, mondayOf, sampleData, columnOf, isOverdue, moveCard, findCard, parseData };
