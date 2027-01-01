import { useState } from 'react'
import { PRIORITIES, STATUSES } from './constants.js'

const EMPTY = { keyword: '', status: '', priority: '' }

export default function SearchForm({ onSearch }) {
  const [values, setValues] = useState(EMPTY)

  const change = (event) => setValues({ ...values, [event.target.name]: event.target.value })

  const submit = (event) => {
    event.preventDefault()
    onSearch({ ...values })
  }

  const clear = () => {
    setValues(EMPTY)
    onSearch({ ...EMPTY })
  }

  return (
    <search>
    <form className="search" onSubmit={submit}>
      <label>
        キーワード
        <input type="search" name="keyword" value={values.keyword} onChange={change} />
      </label>
      <label>
        状態
        <select name="status" value={values.status} onChange={change}>
          <option value="">すべて</option>
          {STATUSES.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <label>
        優先順位
        <select name="priority" value={values.priority} onChange={change}>
          <option value="">すべて</option>
          {Object.entries(PRIORITIES).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <button type="submit" className="primary">検索</button>
      <button type="button" onClick={clear}>クリア</button>
    </form>
    </search>
  )
}
