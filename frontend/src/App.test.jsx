// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App.jsx'

const card = (id, title, priority) => ({ id, title, description: '', status: 'todo', priority, dueDate: '' })
const CARDS = [card('1', '低いカード', 'low'), card('2', '高いカード', 'high')]

const titles = () => [...document.querySelectorAll('.card-title')].map((node) => node.textContent)

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => CARDS })))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('並び順の選択は、開き直しても残る', async () => {
  render(<App />)
  await screen.findByText('高いカード')
  expect(titles()).toEqual(['高いカード', '低いカード'])

  // 未着手の列の「優先順位」を解除して、手動の順番にする
  fireEvent.click(screen.getAllByRole('button', { name: '優先順位' })[0])
  expect(titles()).toEqual(['低いカード', '高いカード'])

  cleanup()
  render(<App />)
  await screen.findByText('高いカード')
  expect(titles()).toEqual(['低いカード', '高いカード'])
})

test('ドラッグのつまみは、編集と削除のボタンを含まない', async () => {
  render(<App />)
  const handle = await screen.findByRole('button', { name: '「高いカード」を移動' })
  expect(handle.querySelector('button')).toBeNull()
  expect(handle.closest('article').getAttribute('role')).toBeNull()
})

test('削除を取り消すと、API を呼ばない', async () => {
  // jsdom は showModal を持たない
  HTMLDialogElement.prototype.showModal ??= function () { this.open = true }
  render(<App />)
  await screen.findByText('高いカード')

  fireEvent.click(screen.getAllByRole('button', { name: '削除' })[0])
  expect(screen.getByRole('dialog').textContent).toContain('このカードを削除しますか？')
  fireEvent.click(screen.getByRole('button', { name: 'キャンセル' }))

  expect(screen.queryByRole('dialog')).toBeNull()
  expect(fetch.mock.calls.some(([, options]) => options?.method === 'DELETE')).toBe(false)
})

test('正しくないファイルは、送らずに知らせる', async () => {
  render(<App />)
  await screen.findByText('高いカード')

  const file = { text: async () => '{"todo": []}' }
  fireEvent.change(document.querySelector('input[type=file]'), { target: { files: [file] } })

  await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('今の内容は変えていません'))
  expect(fetch.mock.calls.some(([, options]) => options?.method === 'PUT')).toBe(false)
})
