import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { seed, Wallet, Payment, post } from './ledger'
export const uid = () =>
  'NF-' +
  Date.now().toString(36).toUpperCase() +
  '-' +
  Math.random().toString(36).slice(2, 7).toUpperCase()
type Account = {
  name: string
  wallet: Wallet
  frozen: boolean
  theme: number
  seen: string
  hidden: boolean
}
const account = (name: string): Account => ({
  name,
  wallet: seed(),
  frozen: false,
  theme: 0,
  seen: '',
  hidden: false,
})
type Data = { accounts: Account[]; active: number; dark: boolean }
type Store = Data & {
  ready: boolean
  warning: boolean
  load: () => Promise<void>
  update: (patch: Partial<Data>) => void
  edit: (patch: Partial<Account>) => void
  pay: (p: Payment, id: string) => void
  join: (name: string) => void
  reset: () => void
}
const key = 'nairaflow-demo-v1'
const initial = (): Data => ({
  accounts: [account('Chigozie Emmanuel')],
  active: -1,
  dark: false,
})
// Serialize writes to prevent older snapshots from overtaking newer actions.
let writes = Promise.resolve()
export const useApp = create<Store>((set, get) => ({
  ...initial(),
  ready: false,
  warning: false,
  async load() {
    try {
      const raw = await AsyncStorage.getItem(key)
      if (raw) {
        const d = JSON.parse(raw) as Data
        if (
          !Array.isArray(d.accounts) ||
          !d.accounts.length ||
          !Number.isInteger(d.active) ||
          d.active < -1 ||
          d.active >= d.accounts.length ||
          !d.accounts.every(
            (a) =>
              a.name &&
              Array.isArray(a.wallet.history) &&
              Array.isArray(a.wallet.goals) &&
              Number.isSafeInteger(a.wallet.balance),
          )
        )
          throw Error()
        set({ accounts: d.accounts, active: d.active, dark: !!d.dark })
      }
    } catch {
      set({ warning: true })
    } finally {
      set({ ready: true })
    }
  },
  update(patch) {
    set(patch)
    const { accounts, active, dark } = get()
    const value = JSON.stringify({ accounts, active, dark })
    writes = writes
      .then(() => AsyncStorage.setItem(key, value))
      .then(() => set({ warning: false }))
      .catch(() => set({ warning: true }))
  },
  edit(patch) {
    const s = get()
    s.update({ accounts: s.accounts.map((a, i) => (i === s.active ? { ...a, ...patch } : a)) })
  },
  pay(p, id) {
    const s = get()
    const a = s.accounts[s.active]
    if (p.kind === 'Shopping' && a.frozen) throw Error('Unfreeze the virtual card first.')
    s.edit({ wallet: post(a.wallet, p, id) })
  },
  join(name) {
    const s = get()
    s.update({ accounts: [...s.accounts, account(name)], active: s.accounts.length })
  },
  reset() {
    get().edit(account(get().accounts[get().active].name))
  },
}))
export function useAccount() {
  return useApp((s) => s.accounts[s.active] ?? s.accounts[0])
}
