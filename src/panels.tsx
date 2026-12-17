import React, { useState } from 'react'
import { View, useWindowDimensions } from 'react-native'
import {
  Eye,
  EyeOff,
  Plus,
  ArrowUpRight,
  Smartphone,
  Wifi,
  ArrowDownLeft,
  Plane,
  Laptop,
  Target,
  ChevronRight,
  Snowflake,
  Nfc,
} from 'lucide-react-native'
import Svg, { Circle } from 'react-native-svg'
import {
  T,
  Tap,
  Title,
  Box,
  Item,
  Waves,
  Badge,
  Field,
  Chips,
  Btn,
  Line,
  between,
  row,
  center,
  lime,
  purple,
  useColors,
} from './ui'
import { cash, summary, Goal, credit } from './ledger'
import { useApp, useAccount } from './store'
import type { Open } from './flows'
export function Balance({ open }: { open: Open }) {
  const a = useAccount(),
    edit = useApp((s) => s.edit)
  const { income, spent } = summary(a.wallet, 30)
  const EyeIcon = a.hidden ? EyeOff : Eye
  return (
    <View
      style={{
        borderRadius: 25,
        padding: 22,
        overflow: 'hidden',
        backgroundColor: purple,
        gap: 6,
      }}
    >
      <Waves />
      <View style={between}>
        <Tap
          on={() => edit({ hidden: !a.hidden })}
          style={{ ...row, paddingVertical: 4 }}
          label={a.hidden ? 'Show balance' : 'Hide balance'}
        >
          <T color="#f2ebff" b={700}>
            Available balance
          </T>
          <EyeIcon size={18} color="white" />
        </Tap>
        <T color="white" size={12} b={800}>
          NGN
        </T>
      </View>
      <T one color="white" size={useWindowDimensions().width < 390 ? 28 : 34} b={800}>
        {a.hidden ? '••••••' : cash(a.wallet.balance)}
      </T>
      <View style={{ ...row, gap: 24, marginTop: 17 }}>
        {[income, spent].map((v, i) => {
          const Icon = i ? ArrowUpRight : ArrowDownLeft
          return (
            <View key={i} style={{ gap: 3, flexShrink: 1 }}>
              <View style={{ ...row, gap: 4 }}>
                <Icon size={15} color={lime} />
                <T color="#f5f0ff" size={12}>
                  {i ? 'Spent' : 'Income'} · 30d
                </T>
              </View>
              <T color="white" one b={800}>
                {a.hidden ? '••••' : cash(v)}
              </T>
            </View>
          )
        })}
      </View>
    </View>
  )
}
export function Actions({ open }: { open: Open }) {
  return (
    <View style={{ ...between, gap: 2 }}>
      {(['Send', 'Add money', 'Airtime', 'Data'] as const).map((t, i) => (
        <Tap
          key={t}
          on={() => open(t)}
          style={{ ...center, flex: 1, gap: 8, paddingVertical: 4 }}
        >
          <Badge
            icon={[ArrowUpRight, Plus, Smartphone, Wifi][i]}
            bg={['#e9e3ff', '#d7f6e9', '#ffecce', '#dceaff'][i]}
            tint={['#5e32ce', '#08745a', '#aa5600', '#225bc3'][i]}
            size={50}
          />
          <T b={700} size={12}>
            {t}
          </T>
        </Tap>
      ))}
    </View>
  )
}
export function GoalRow({ g, open }: { g: Goal; open: Open }) {
  const c = useColors(),
    a = useAccount(),
    ratio = g.saved / g.target
  return (
    <Tap on={() => open('Manage goal', g.id)} style={{ gap: 12, paddingVertical: 4 }}>
      <View style={row}>
        <Badge icon={g.id === 'a' ? Laptop : g.id === 'b' ? Plane : Target} size={41} />
        <View style={{ flex: 1 }}>
          <T b={800}>{g.title}</T>
          <T color={c.muted} size={12}>
            {a.hidden ? '••••••' : cash(g.saved) + ' of ' + cash(g.target)}
          </T>
        </View>
        <T color={c.accent} b={800}>
          {Math.floor(ratio * 100)}%
        </T>
        <ChevronRight size={16} color={c.muted} />
      </View>
      <View style={{ height: 7, borderRadius: 7, backgroundColor: c.soft }}>
        <View
          style={{
            height: 7,
            borderRadius: 7,
            width: `${ratio * 100}%`,
            backgroundColor: purple,
          }}
        />
      </View>
    </Tap>
  )
}
const chartColors = ['#7152e5', '#12ab8f', '#ffa944', '#ed759e', '#4697eb', '#bc88ed']
export function Spending() {
  const a = useAccount(),
    c = useColors()
  const [range, set] = useState('7 days')
  const { groups, spent } = summary(a.wallet, range === '7 days' ? 7 : 30)
  let start = 0
  return (
    <Box>
      <Title text="Spending" />
      <Chips items={['7 days', '30 days']} value={range} set={set} />
      {spent ? (
        <>
          <View style={{ ...center, height: 168 }}>
            <Svg width="168" height="168" viewBox="0 0 168 168">
              {groups.map(([k, v], i) => {
                const circ = 2 * Math.PI * 72
                const length = (v / spent) * circ,
                  angle = start
                start += (v / spent) * 360
                return (
                  <Circle
                    key={k}
                    cx={84}
                    cy={84}
                    r={72}
                    fill="none"
                    strokeWidth={16}
                    stroke={chartColors[i % 6]}
                    strokeDasharray={[
                      Math.max(0.001, length - (groups.length > 1 ? 2 : 0)),
                      circ,
                    ]}
                    transform={'rotate(' + (angle - 90) + ' 84 84)'}
                  />
                )
              })}
            </Svg>
            <View style={{ ...center, position: 'absolute', maxWidth: 127 }}>
              <T color={c.muted} size={12}>
                Total spent
              </T>
              <T size={spent >= 100000000 ? 13 : 17} b={800}>
                {a.hidden ? '••••' : cash(spent)}
              </T>
            </View>
          </View>
          {groups.map(([kind, v], i) => (
            <View key={kind} style={between}>
              <View style={row}>
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 4,
                    backgroundColor: chartColors[i % 6],
                  }}
                />
                <T size={13}>{kind}</T>
              </View>
              <T size={13} b={800}>
                {a.hidden ? '••••' : cash(v)}
              </T>
            </View>
          ))}
        </>
      ) : (
        <T color={c.muted}>No spending in this period.</T>
      )}
    </Box>
  )
}
export function History({ open }: { open: Open }) {
  const a = useAccount(),
    c = useColors()
  const [q, setQ] = useState(''),
    [filter, set] = useState('All')
  const items = a.wallet.history.filter(
    (t) =>
      [t.kind, t.title, t.detail, t.id]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()) &&
      (filter === 'All' || credit(t.kind) === (filter === 'Money in')),
  )
  return (
    <Box>
      <Field
        label="Search transactions"
        placeholder="Name, category or reference"
        value={q}
        onChangeText={setQ}
      />
      <Chips items={['All', 'Money in', 'Money out']} value={filter} set={set} />
      <T color={c.muted}>
        {items.length} {items.length === 1 ? 'result' : 'results'}
      </T>
      <View>
        {items.map((tx) => (
          <Item key={tx.id} tx={tx} on={() => open('Receipt', tx.id)} />
        ))}
        {!items.length && <T>No matches. Try another search.</T>}
      </View>
    </Box>
  )
}
export function Cards() {
  const a = useAccount(),
    edit = useApp((s) => s.edit),
    c = useColors()
  const [show, toggle] = useState(false)
  return (
    <>
      <View
        style={{
          maxWidth: 470,
          width: '100%',
          alignSelf: 'center',
          padding: 24,
          gap: 29,
          borderRadius: 24,
          backgroundColor: purple,
          overflow: 'hidden',
        }}
      >
        <Waves theme={a.frozen ? 1 : a.theme} />
        <View style={between}>
          <T color="white" b={800} size={20}>
            NairaFlow
          </T>
          {a.frozen ? <Snowflake size={25} color={lime} /> : <Nfc size={25} color={lime} />}
        </View>
        <T color="white" size={20} b={700}>
          {show ? 'DEMO  0000  0000  2048' : '••••   ••••   ••••   2048'}
        </T>
        <View style={between}>
          <T style={{ flex: 1 }} one b={700} color="white">
            {a.name.toUpperCase()}
          </T>
          <T color={lime} size={12} b={800}>
            {a.frozen ? 'FROZEN' : 'DEMO ONLY'}
          </T>
        </View>
      </View>
      <Box>
        <Title text="Virtual card" />
        <Line label="Status" value={a.frozen ? 'Frozen' : 'Active'} />
        <T size={13} color={c.muted}>
          Simulated card only. Freezing blocks practice card purchases. Wallet transfers stay
          available.
        </T>
        <Chips
          items={['Violet', 'Midnight', 'Jade']}
          value={['Violet', 'Midnight', 'Jade'][a.theme]}
          set={(v) => edit({ theme: ['Violet', 'Midnight', 'Jade'].indexOf(v) })}
        />
        <Btn
          title={show ? 'Hide demo number' : 'Show demo number'}
          on={() => toggle(!show)}
          alt
        />
        <Btn
          title={a.frozen ? 'Unfreeze card' : 'Freeze card'}
          on={() => edit({ frozen: !a.frozen })}
          alt
        />
      </Box>
    </>
  )
}
