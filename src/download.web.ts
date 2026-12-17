import { Entry } from './ledger'
import { receipt } from './receipt'
export async function download(t: Entry) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([receipt(t)], { type: 'text/plain;charset=utf-8' }))
  a.download = t.id + '-DEMO.txt'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
