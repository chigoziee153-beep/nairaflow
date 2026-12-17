import { test } from 'node:test'
import assert from 'node:assert/strict'
import { seed, cash, parseAmount, summary, post, day } from '../src/ledger.ts'
const now = new Date(2026, 11, 17, 12).getTime()
const w = seed(now)
const payment = {
  kind: 'Transfer',
  title: 'Demo friend',
  detail: 'Demo debit',
  amount: 200050,
}
const send = (data, patch, id = 'A') => post(data, { ...payment, ...patch }, id, now)
test('Amounts round-trip in kobo', () => {
  assert.equal(parseAmount('2000.50'), 200050)
  assert.equal(parseAmount('0.01'), 1)
  assert.equal(cash(200050), '₦2,000.50')
  assert.equal(cash(1), '₦0.01')
})
test('Reject ambiguous formats and excess precision', () => {
  for (const text of ['2e5', '-1', '0.001', '₦50', '1,000', '999999999', ''])
    assert.equal(parseAmount(text), 0)
})
test('No NaN or fractional kobo', () => {
  for (const amount of [0, NaN, 0.5, -1, Infinity]) assert.throws(() => send(w, { amount }))
})
test('Atomic immutable transfer', () => {
  const result = send(w, {})
  assert.equal(w.balance, 28165000)
  assert.equal(result.balance, 27964950)
  assert.equal(result.history[0].after, result.balance)
  assert.equal(result.history.length, w.history.length + 1)
})
test('Repeated confirmation cannot post the same operation twice', () => {
  const first = send(w, {})
  assert.equal(send(first, {}), first)
})
test('No overdrafts', () =>
  assert.throws(() => send(w, { amount: w.balance + 1 }), /Insufficient/))
test('Funding credits the wallet', () =>
  assert.equal(send(w, { kind: 'Deposit' }).balance, w.balance + payment.amount))
test('A goal round trip conserves total and excludes internal movements from spending', () => {
  const x = send(w, { kind: 'Savings', goalId: 'a' })
  const y = send(x, { kind: 'Withdrawal', goalId: 'a' }, 'B')
  assert.equal(x.balance + x.goals[0].saved, w.balance + w.goals[0].saved)
  assert.equal(y.balance, w.balance)
  assert.deepEqual(summary(y, 7, now), summary(w, 7, now))
})
test('Missing goal, target overflow and excess withdrawal are rejected', () => {
  assert.throws(() => send(w, { kind: 'Savings', goalId: 'absent' }))
  assert.throws(() => send(w, { kind: 'Savings', goalId: 'a', amount: 18000001 }))
  assert.throws(() => send(w, { kind: 'Withdrawal', goalId: 'b', amount: 7500001 }))
})
test('Spending includes purchases and transfers within the selected calendar range', () => {
  assert.equal(summary(w, 7, now).spent, 6885000)
  assert.equal(summary(w, 30, now).spent, 12835000)
  assert.equal(summary(w, 7, now + 40 * day).spent, 0)
})
