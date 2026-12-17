import { cash, Entry } from './ledger'
export function lines(t: Entry) {
  return [
    ['Type', t.kind],
    ['Description', t.title],
    ['Details', t.detail],
    ['Amount', cash(t.amount)],
    ['Reference', t.id],
    ['Date', new Date(t.time).toLocaleString('en-GB')],
    ['Status', 'Simulated • no funds moved'],
  ]
}
export function receipt(t: Entry) {
  return [
    'NAIRAFLOW  /  PORTFOLIO SIMULATION',
    'DEMO ONLY — NOT PROOF OF PAYMENT',
    '',
    ...lines(t).map(([key, value]) => key + ': ' + value),
    '',
    'NO REAL MONEY OR SERVICES EXCHANGED',
  ].join('\n')
}
