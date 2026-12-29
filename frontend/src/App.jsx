import { useEffect, useState } from 'react'

export default function App() {
  const [status, setStatus] = useState('確認中')

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.status))))
      .then(() => setStatus('接続できました'))
      .catch(() => setStatus('接続できません'))
  }, [])

  return (
    <main>
      <h1>タスク管理アプリ</h1>
      <p>サーバー：{status}</p>
    </main>
  )
}
