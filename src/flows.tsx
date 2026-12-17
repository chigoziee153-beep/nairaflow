import React, { useState, useRef } from 'react'
import {
  Modal,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native'
import { X, Check } from 'lucide-react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useApp, useAccount, uid } from './store'
import { T, Tap, Btn, Field, Line, Badge, Chips, between, center, useColors } from './ui'
import { cash, parseAmount, Payment, post } from './ledger'
import { lines } from './receipt'
import { download } from './download'
export type Flow =
  | 'Card purchase'
  | 'Send'
  | 'Add money'
  | 'Airtime'
  | 'Data'
  | 'New goal'
  | 'Manage goal'
  | 'Receipt'
  | 'Edit profile'
  | 'Reset demo'
  | 'Notifications'
  | 'Create profile'
  | 'Sign in'
  | 'Delete profile'
export type Open = (flow: Flow, id?: string) => void
const people = ['Amaka Okafor', 'Musa Bello', 'Kemi Adeyemi', 'Daniel Obi']
const banks = ['Cedar Bank', 'Palm Bank', 'Orchid Bank', 'Delta Bank']
const networks = ['MTN', 'Airtel', 'Glo', '9mobile']
const bundles = ['1 GB • 1 day', '3 GB • 7 days', '8 GB • 30 days', '20 GB • 30 days']
export function FlowSheet({
  flow,
  id,
  close,
}: {
  flow: Flow
  id?: string
  close: () => void
}) {
  const c = useColors(),
    s = useApp(),
    a = useAccount(),
    { wallet: w } = a
  const insets = useSafeAreaInsets(),
    { height, width } = useWindowDimensions()
  const [value, amount] = useState(''),
    [text, setText] = useState(flow === 'Edit profile' ? a.name : ''),
    [note, setNote] = useState('')
  const [which, choose] = useState(''),
    [network, pickNetwork] = useState(networks[0]),
    [line, pickLine] = useState('Demo line 01')
  const [mode, pickMode] = useState('Save'),
    [error, fail] = useState(''),
    [review, preview] = useState<Payment>(),
    [done, finish] = useState('')
  const [operation] = useState(uid),
    busy = useRef(false)
  const money = parseAmount(value)
  const goal = w.goals.find((g) => g.id === id)
  const tx = w.history.find((t) => t.id === (done || id))
  const guard = (fn: () => void) => {
    fail('')
    try {
      fn()
    } catch (e) {
      fail(e instanceof Error ? e.message : 'Please check your entries.')
    }
  }
  const check = (p: Payment) =>
    guard(() => {
      post(w, p, operation)
      preview(p)
    })
  const confirm = () =>
    guard(() => {
      if (!review || busy.current) return
      busy.current = true
      try {
        s.pay(review, operation)
        finish(operation)
      } finally {
        busy.current = false
      }
    })
  const description = (str: string) => (
    <T size={13} color={c.muted}>
      {str}
    </T>
  )
  const input = (
    <Field
      label="Amount (₦)"
      placeholder="0.00"
      value={value}
      onChangeText={(v) => {
        amount(v)
        fail('')
      }}
      keyboardType="decimal-pad"
      maxLength={11}
      style={{ fontSize: 24 }}
    />
  )
  const quick = (
    <Chips
      items={['₦500', '₦1,000', '₦2,000', '₦5,000']}
      value={''}
      set={(n) => amount(n.replace(/\D/g, ''))}
    />
  )
  const balance = description(
    'Available balance  •  ' + (a.hidden ? '••••••' : cash(w.balance)),
  )
  const next = (p: Payment) => <Btn title="Review transaction" on={() => check(p)} />
  const nameInput = (
    <Field
      label="Display name"
      placeholder="Choose a fictional name"
      maxLength={32}
      value={text}
      onChangeText={setText}
    />
  )
  function content() {
    if (done || flow === 'Receipt') {
      if (!tx) return <T>Receipt unavailable.</T>
      return (
        <>
          <View style={{ ...center, gap: 8 }}>
            <Badge icon={Check} size={58} tint="#087755" bg="#d8f7e8" />
            <T b={800} size={26}>
              {cash(tx.amount)}
            </T>
            <T color={c.green} b={800}>
              Simulation complete
            </T>
          </View>
          {lines(tx)
            .filter(([k]) => k !== 'Amount')
            .map(([label, v]) => (
              <Line key={label} label={label} value={v} />
            ))}
          {description('Portfolio demo only. This is not proof of payment.')}
          <Btn
            title={
              Platform.OS === 'web' ? 'Download demo receipt' : 'Save or share demo receipt'
            }
            alt
            on={() =>
              download(tx).catch(() =>
                fail('Could not export. Check device sharing settings.'),
              )
            }
          />
          <Btn title="Done" on={close} />
        </>
      )
    }
    if (review)
      return (
        <>
          <Line label="Action" value={review.kind} />
          <Line label="For" value={review.title} />
          <Line label="Details" value={review.detail} />
          <Line label="Amount" value={cash(review.amount)} />
          <Line label="Fee" value="₦0.00" />
          {description(
            'This changes your local demo balance only. No real payment or service will be processed.',
          )}
          <Btn title="Confirm simulation" on={confirm} />
          <Btn
            title="Edit details"
            alt
            on={() => {
              preview(undefined)
              fail('')
            }}
          />
        </>
      )
    switch (flow) {
      case 'Card purchase':
        return (
          <>
            {description('Simulate a payment at a fictional store using your virtual card.')}
            {input}
            {balance}
            <Btn
              title="Review transaction"
              disabled={a.frozen}
              on={() =>
                check({
                  kind: 'Shopping',
                  title: 'Atlas Market',
                  detail: 'Virtual card • 2048',
                  amount: money,
                })
              }
            />
          </>
        )
      case 'Send': {
        const n = people.indexOf(which)
        return (
          <>
            {description(
              'Choose a fictional beneficiary. Real bank details are never required.',
            )}
            <Chips items={people} value={which} set={choose} />
            {which && <Line label="Demo bank" value={banks[n]} />}
            {input}
            {balance}
            <Field
              label="Note (optional)"
              maxLength={55}
              value={note}
              onChangeText={setNote}
              placeholder="What is this for?"
            />
            <Btn
              title="Review transaction"
              on={() =>
                which
                  ? check({
                      kind: 'Transfer',
                      amount: money,
                      title: which,
                      detail: [banks[n], note.trim()].filter(Boolean).join(' • '),
                    })
                  : fail('Choose a beneficiary.')
              }
            />
          </>
        )
      }
      case 'Add money':
        return (
          <>
            {description('Fund the wallet with practice money. No payment details needed.')}
            {input}
            <Chips
              items={['₦5,000', '₦20,000', '₦50,000']}
              value=""
              set={(v) => amount(v.replace(/\D/g, ''))}
            />
            {next({
              kind: 'Deposit',
              title: 'Wallet top-up',
              detail: 'Demo funding',
              amount: money,
            })}
          </>
        )
      case 'Data':
      case 'Airtime': {
        const price = [50000, 150000, 300000, 750000]
        const index = bundles.indexOf(which)
        return (
          <>
            <T>Network</T>
            <Chips items={networks} value={network} set={pickNetwork} />
            <Chips items={['Demo line 01', 'Demo line 02']} value={line} set={pickLine} />
            {flow === 'Airtime' ? (
              <>
                {input}
                {quick}
              </>
            ) : (
              bundles.map((plan, i) => (
                <Tap
                  key={plan}
                  on={() => choose(plan)}
                  style={{
                    ...between,
                    padding: 13,
                    borderWidth: 1,
                    borderRadius: 14,
                    borderColor: which === plan ? c.accent : c.line,
                    backgroundColor: which === plan ? c.soft : c.box,
                  }}
                >
                  <T>{plan}</T>
                  <T b={800}>{cash(price[i])}</T>
                </Tap>
              ))
            )}
            {balance}
            <Btn
              title="Review transaction"
              on={() =>
                flow === 'Data' && index < 0
                  ? fail('Select a data plan.')
                  : check({
                      kind: flow,
                      amount: flow === 'Data' ? price[index] : money,
                      title: network + ' ' + flow.toLowerCase(),
                      detail: [line, which].filter(Boolean).join(' • '),
                    })
              }
            />
          </>
        )
      }
      case 'New goal':
        return (
          <>
            <Field
              label="Goal name"
              value={text}
              maxLength={28}
              onChangeText={setText}
              placeholder="e.g. Rent"
            />
            <T>How much do you want to save?</T>
            {input}
            <Btn
              title="Create goal"
              on={() => {
                if (!text.trim() || !money)
                  return fail('Enter a goal name and valid target amount.')
                if (w.goals.some((g) => g.title.toLowerCase() === text.trim().toLowerCase()))
                  return fail('Choose a different goal name.')
                s.edit({
                  wallet: {
                    ...w,
                    goals: [
                      { title: text.trim(), saved: 0, target: money, id: uid() },
                      ...w.goals,
                    ],
                  },
                })
                close()
              }}
            />
          </>
        )
      case 'Manage goal':
        return (
          goal && (
            <>
              <T b={800} size={20}>
                {goal.title}
              </T>
              <Line
                label="Saved"
                value={a.hidden ? '••••••' : cash(goal.saved) + ' of ' + cash(goal.target)}
              />
              <Chips items={['Save', 'Withdraw']} value={mode} set={pickMode} />
              {input}
              {balance}
              {next({
                kind: mode === 'Save' ? 'Savings' : 'Withdrawal',
                goalId: id,
                amount: money,
                title: goal.title,
                detail: mode === 'Save' ? 'Moved to savings' : 'Returned to wallet',
              })}
              {!goal.saved && (
                <Btn
                  title="Remove empty goal"
                  alt
                  on={() => {
                    s.edit({ wallet: { ...w, goals: w.goals.filter((g) => g.id !== id) } })
                    close()
                  }}
                />
              )}
            </>
          )
        )
      case 'Create profile':
      case 'Edit profile':
        return (
          <>
            {description(
              'Local demo profile only. Use a nickname. Do not enter private information.',
            )}
            {nameInput}
            <Btn
              title={flow === 'Create profile' ? 'Create demo profile' : 'Save changes'}
              on={() => {
                const name = text.trim()
                if (
                  !name ||
                  s.accounts.some(
                    (item, i) =>
                      item.name.toLowerCase() === name.toLowerCase() && i !== s.active,
                  )
                )
                  return fail('Choose a unique display name.')
                if (flow === 'Create profile') s.join(name)
                else s.edit({ name })
                close()
              }}
            />
          </>
        )
      case 'Sign in':
        return (
          <>
            {description(
              'Pick a saved profile on this device. Sign-in is simulated without passwords.',
            )}
            {s.accounts.map((x, i) => (
              <Btn
                key={x.name}
                title={x.name}
                alt
                on={() => {
                  s.update({ active: i })
                  close()
                }}
              />
            ))}
          </>
        )
      case 'Reset demo':
        return (
          <>
            {description(
              'Replace this profile’s transactions, goals and card settings with fresh sample data? This cannot be undone.',
            )}
            <Btn
              title="Reset this wallet"
              on={() => {
                s.reset()
                close()
              }}
            />
          </>
        )
      case 'Delete profile':
        return (
          <>
            {description(
              'Delete this local profile and its history? If it is the last profile, a new sample will be created.',
            )}
            <Btn
              title="Delete this profile"
              on={() => {
                const accounts = s.accounts.filter((_, i) => i !== s.active)
                if (accounts.length) s.update({ accounts, active: -1 })
                else {
                  s.edit({ name: 'Chigozie Emmanuel' })
                  s.reset()
                  s.update({ active: -1 })
                }
                close()
              }}
            />
          </>
        )
      case 'Notifications':
        return (
          <>
            {description('Recent wallet updates')}
            {w.history.slice(0, 5).map((t) => (
              <Line
                key={t.id}
                label={t.kind}
                value={t.title + ' · ' + (a.hidden ? '••••' : cash(t.amount))}
              />
            ))}
            <Btn
              title="Mark as read"
              on={() => {
                s.edit({ seen: w.history[0].id })
                close()
              }}
            />
          </>
        )
    }
  }
  return (
    <Modal transparent animationType="fade" visible onRequestClose={close}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{
          flex: 1,
          backgroundColor: '#100c306e',
          alignItems: 'center',
          justifyContent: width < 600 ? 'flex-end' : 'center',
        }}
      >
        <View
          style={{
            backgroundColor: c.box,
            width: '100%',
            maxWidth: 490,
            borderTopLeftRadius: 26,
            borderTopRightRadius: 26,
            borderRadius: width < 600 ? 0 : 26,
            maxHeight: height - insets.top - 26,
            paddingBottom: Math.max(insets.bottom, 12),
          }}
        >
          <View style={{ ...between, padding: 21 }}>
            <T size={20} b={800}>
              {done ? 'Demo receipt' : review ? 'Review transaction' : flow}
            </T>
            <Tap
              label="Close"
              on={close}
              style={{
                ...center,
                backgroundColor: c.bg,
                width: 36,
                height: 36,
                borderRadius: 24,
              }}
            >
              <X color={c.ink} size={19} />
            </Tap>
          </View>
          <ScrollView
            key={done || review?.kind || flow}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: 16, paddingHorizontal: 22, paddingBottom: 15 }}
          >
            {content()}
            {!!error && <T color={c.bad}>{error}</T>}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
