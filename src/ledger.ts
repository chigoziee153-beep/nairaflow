// All monetary values are integer kobo. No floating point arithmetic on balances.
export type Kind =
  | 'Transfer'
  | 'Airtime'
  | 'Data'
  | 'Deposit'
  | 'Savings'
  | 'Withdrawal'
  | 'Shopping'
  | 'Transport'
  | 'Food'
export type Payment = {
  kind: Kind
  title: string
  amount: number
  detail: string
  goalId?: string
}
export type Entry = Payment & { id: string; time: number; after: number }
export type Goal = { id: string; title: string; target: number; saved: number }
export type Wallet = { balance: number; goals: Goal[]; history: Entry[] }
export const day = 86400000
export const credit = (k: Kind) => k === 'Deposit' || k === 'Withdrawal'
export const expense = (k: Kind) => !credit(k) && k !== 'Savings'
export const cash = (k: number) =>
  '₦' +
  Math.floor(k / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',') +
  '.' +
  String(k % 100).padStart(2, '0')
export function parseAmount(s: string) {
  const text = s.trim()
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(text)) return 0
  const [whole, part = ''] = text.split('.')
  return Number(whole) * 100 + Number(part.padEnd(2, '0'))
}
export function post(w: Wallet, p: Payment, id: string, time = Date.now()): Wallet {
  if (w.history.some((t) => t.id === id)) return w
  if (!Number.isSafeInteger(p.amount) || p.amount <= 0 || p.amount > 9999999999)
    throw Error('Enter an amount between ₦0.01 and ₦99,999,999.99.')
  const balance = w.balance + (credit(p.kind) ? p.amount : -p.amount)
  if (balance < 0) throw Error('Insufficient wallet balance. Try a smaller amount.')
  if (!Number.isSafeInteger(balance)) throw Error('Wallet limit reached.')
  let goals = w.goals
  if (p.kind === 'Savings' || p.kind === 'Withdrawal') {
    const goal = w.goals.find((g) => g.id === p.goalId)
    if (!goal) throw Error('Choose an existing goal.')
    const saved = goal.saved + (p.kind === 'Savings' ? p.amount : -p.amount)
    if (saved < 0) throw Error('You cannot withdraw more than this goal holds.')
    if (saved > goal.target)
      throw Error(
        'That exceeds your target. You can add up to ' + cash(goal.target - goal.saved) + '.',
      )
    goals = w.goals.map((g) => (g === goal ? { ...g, saved } : g))
  }
  return { balance, goals, history: [{ ...p, id, time, after: balance }, ...w.history] }
}
export function summary(w: Wallet, days: number, now = Date.now()) {
  const groups: Record<string, number> = {}
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - days + 1)
  let spent = 0,
    income = 0
  for (const item of w.history) {
    if (item.time < start.getTime() || item.time > now) continue
    if (item.kind === 'Deposit') income += item.amount
    if (!expense(item.kind)) continue
    spent += item.amount
    groups[item.kind] = (groups[item.kind] || 0) + item.amount
  }
  return { spent, income, groups: Object.entries(groups).sort((a, b) => b[1] - a[1]) }
}
export function seed(now = Date.now()) {
  let w: Wallet = {
    balance: 0,
    goals: [
      { id: 'a', title: 'New laptop', target: 45000000, saved: 0 },
      { id: 'b', title: 'Travel fund', target: 20000000, saved: 0 },
    ],
    history: [],
  }
  const rows: [number, Kind, string, number, string, string?][] = [
    [26, 'Deposit', 'Opening balance', 320000, 'Demo funding'],
    [22, 'Shopping', 'Market Square', 24500, 'Groceries'],
    [19, 'Savings', 'Travel fund', 75000, 'Moved to savings', 'b'],
    [14, 'Deposit', 'Project payment', 250000, 'Studio North'],
    [12, 'Savings', 'New laptop', 270000, 'Moved to savings', 'a'],
    [8, 'Transfer', 'Musa Bello', 35000, 'Shared expenses'],
    [6, 'Transport', 'City Ride', 6400, 'Trip to Ikeja'],
    [5, 'Shopping', 'Home Store', 12400, 'Household goods'],
    [4, 'Data', 'Airtel data', 3000, '8 GB • 30 days'],
    [3, 'Food', 'The Lunch Box', 7200, 'Lunch'],
    [2, 'Shopping', 'Market Square', 18650, 'Groceries'],
    [1, 'Transport', 'City Ride', 4200, 'Trip to Yaba'],
    [0.18, 'Airtime', 'MTN airtime', 2000, 'Demo line 01'],
    [0.08, 'Deposit', 'Freelance payment', 185000, 'Brightline Studio'],
    [0.02, 'Transfer', 'Amaka Okafor', 15000, 'Design collaboration'],
  ]
  for (const [ago, kind, title, amount, detail, goalId] of rows)
    w = post(
      w,
      { kind, title, amount: amount * 100, detail, goalId },
      'NF-SAMPLE-' + (101 + w.history.length),
      now - Math.round(ago * day),
    )
  return w
}
