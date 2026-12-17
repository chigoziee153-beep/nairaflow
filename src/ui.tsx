import React, { ReactNode } from 'react'
import {
  View,
  Text,
  Pressable,
  TextInput,
  ViewStyle,
  TextStyle,
  TextInputProps,
} from 'react-native'
import Svg, { Path, Defs, LinearGradient, Stop, Rect } from 'react-native-svg'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Car,
  ShoppingBag,
  Utensils,
  Smartphone,
  Wifi,
  PiggyBank,
  LucideIcon,
  ChevronRight,
} from 'lucide-react-native'
import { useApp, useAccount } from './store'
import { Kind, Entry, cash, credit } from './ledger'
export const purple = '#6143df',
  lime = '#d6fc83'
export const useColors = () =>
  useApp((s) => s.dark)
    ? {
        bg: '#12121c',
        box: '#1d1d2c',
        ink: '#f7f6ff',
        muted: '#b1b0c5',
        line: '#333345',
        soft: '#302948',
        accent: '#b9a7ff',
        green: '#58dcb0',
        bad: '#ff9b9b',
      }
    : {
        bg: '#f6f6fb',
        box: '#ffffff',
        ink: '#18182c',
        muted: '#66667e',
        line: '#e9e9f2',
        soft: '#efecff',
        accent: '#5c3ed3',
        green: '#097757',
        bad: '#bb303a',
      }
export const row: ViewStyle = { flexDirection: 'row', alignItems: 'center', gap: 10 }
export const between: ViewStyle = { ...row, justifyContent: 'space-between' }
export const center: ViewStyle = { alignItems: 'center', justifyContent: 'center' }
export function T({
  children,
  size = 14,
  b = 600,
  color,
  style,
  one = false,
}: {
  children: ReactNode
  size?: number
  b?: 500 | 600 | 700 | 800
  color?: string
  style?: TextStyle
  one?: boolean
}) {
  const c = useColors()
  return (
    <Text
      numberOfLines={one ? 1 : undefined}
      style={[
        {
          fontFamily: 'Man' + b,
          fontSize: size,
          color: color ?? c.ink,
          letterSpacing: size > 23 ? -1 : size > 15 ? -0.45 : -0.14,
          lineHeight: Math.ceil(size * 1.39),
        },
        style,
      ]}
    >
      {children}
    </Text>
  )
}
export function Tap({
  children,
  on,
  style,
  label,
  disabled = false,
}: {
  children: ReactNode
  on: () => void
  style?: ViewStyle
  label?: string
  disabled?: boolean
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={on}
      style={({ pressed }) => [style, { opacity: disabled ? 0.46 : pressed ? 0.65 : 1 }]}
    >
      {children}
    </Pressable>
  )
}
export function Btn({
  title,
  on,
  alt = false,
  disabled = false,
}: {
  title: string
  on: () => void
  alt?: boolean
  disabled?: boolean
}) {
  const c = useColors()
  return (
    <Tap
      disabled={disabled}
      on={on}
      style={{
        ...center,
        borderRadius: 16,
        padding: 15,
        backgroundColor: alt ? c.soft : purple,
      }}
    >
      <T size={15} b={800} color={alt ? c.accent : 'white'}>
        {title}
      </T>
    </Tap>
  )
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const c = useColors()
  return (
    <View style={{ gap: 7 }}>
      <T b={700}>{label}</T>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        {...props}
        style={[
          {
            fontFamily: 'Man600',
            fontSize: 16,
            color: c.ink,
            padding: 14,
            backgroundColor: c.bg,
            borderRadius: 14,
            borderColor: c.line,
            borderWidth: 1,
          },
          props.style,
        ]}
      />
    </View>
  )
}
export function Box({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const c = useColors()
  return (
    <View
      style={[
        {
          padding: 18,
          borderWidth: 1,
          borderColor: c.line,
          borderRadius: 23,
          backgroundColor: c.box,
          gap: 15,
        },
        style,
      ]}
    >
      {children}
    </View>
  )
}
export function Title({
  text,
  action,
  on,
}: {
  text: string
  action?: string
  on?: () => void
}) {
  const c = useColors()
  return (
    <View style={between}>
      <T size={18} b={800}>
        {text}
      </T>
      {action && on && (
        <Tap on={on} style={{ paddingVertical: 5 }}>
          <T b={800} color={c.accent} size={13}>
            {action}
          </T>
        </Tap>
      )}
    </View>
  )
}
export function Badge({
  icon: Icon,
  tint = purple,
  bg = '#efecff',
  size = 44,
}: {
  icon: LucideIcon
  tint?: string
  bg?: string
  size?: number
}) {
  return (
    <View
      style={{
        ...center,
        width: size,
        height: size,
        borderRadius: size * 0.36,
        backgroundColor: bg,
      }}
    >
      <Icon size={size * 0.49} color={tint} strokeWidth={2} />
    </View>
  )
}
export function Logo({ inverse = false }: { inverse?: boolean }) {
  const c = useColors()
  return (
    <View style={{ ...row, gap: 8 }}>
      <Svg width={35} height={35} viewBox="0 0 40 40">
        <Rect width="40" height="40" rx="13" fill={inverse ? lime : purple} />
        <Path
          d="M8 29L14 11H19L24 22L28 11H33L27 29H22L17 18L13 29Z"
          fill={inverse ? '#23164d' : 'white'}
        />
      </Svg>
      <T size={22} b={800} color={inverse ? 'white' : c.ink}>
        NairaFlow
      </T>
    </View>
  )
}
export function Waves({ theme = 0 }: { theme?: number }) {
  const [from, to] = [
    ['#4024ba', '#8960fc'],
    ['#15142d', '#514985'],
    ['#07504f', '#039586'],
  ][theme]
  const id = React.useId().replace(/[^a-z0-9]/gi, '') + 'nf'
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 400 210" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="85%">
            <Stop offset="0%" stopColor={from} />
            <Stop offset="100%" stopColor={to} />
          </LinearGradient>
        </Defs>
        <Rect width="400" height="210" fill={'url(#' + id + ')'} />
        {Array.from({ length: 36 }, (_, i) => (
          <Path
            key={i}
            d={`M ${70 + i * 4} 240 C ${150 + i * 6} ${85 - i * 4}, ${345 - i * 3} ${290 - i * 3}, ${416 + i * 2} ${-50 + i * 3}`}
            fill="none"
            stroke="#e2fda6"
            strokeWidth=".85"
            opacity={0.19 + i * 0.008}
          />
        ))}
      </Svg>
    </View>
  )
}
export const categories: Record<Kind, [LucideIcon, string, string]> = {
  Transfer: [ArrowUpRight, '#6841df', '#eee9ff'],
  Deposit: [ArrowDownLeft, '#087755', '#d8f7e8'],
  Airtime: [Smartphone, '#a96309', '#fff0c4'],
  Data: [Wifi, '#1762bf', '#dfeeff'],
  Savings: [PiggyBank, '#c55483', '#ffe3ee'],
  Withdrawal: [PiggyBank, '#c55483', '#ffe3ee'],
  Transport: [Car, '#286388', '#d9efff'],
  Food: [Utensils, '#b04d2c', '#ffe3d8'],
  Shopping: [ShoppingBag, '#9b4b87', '#fae0f8'],
}
export const dateText = (ms: number) =>
  new Date(ms).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
export function Item({ tx, on }: { tx: Entry; on: () => void }) {
  const c = useColors(),
    hidden = useAccount().hidden
  const [icon, tint, bg] = categories[tx.kind]
  return (
    <Tap on={on} style={{ ...row, paddingVertical: 9 }}>
      <Badge {...{ icon, tint, bg }} />
      <View style={{ flex: 1, gap: 2 }}>
        <T one b={800}>
          {tx.title}
        </T>
        <T size={12} color={c.muted}>
          {dateText(tx.time)}
        </T>
      </View>
      <T size={13} color={credit(tx.kind) ? c.green : c.ink} b={800}>
        {hidden ? '••••••' : (credit(tx.kind) ? '+' : '−') + cash(tx.amount)}
      </T>
    </Tap>
  )
}
export function Line({ label, value }: { label: string; value: string }) {
  const c = useColors()
  return (
    <View style={{ ...between, alignItems: 'flex-start' }}>
      <T color={c.muted} size={13}>
        {label}
      </T>
      <T style={{ flexShrink: 1, textAlign: 'right' }} b={700}>
        {value}
      </T>
    </View>
  )
}
export function Option({
  icon,
  label,
  on,
  detail,
}: {
  icon: LucideIcon
  label: string
  on: () => void
  detail?: string
}) {
  const c = useColors()
  return (
    <Tap on={on} style={{ ...row, paddingVertical: 5 }}>
      <Badge icon={icon} size={38} />
      <View style={{ flex: 1 }}>
        <T b={700}>{label}</T>
        {detail && (
          <T color={c.muted} size={12}>
            {detail}
          </T>
        )}
      </View>
      <ChevronRight size={18} color={c.muted} />
    </Tap>
  )
}
export function Chips({
  items,
  value,
  set,
}: {
  items: string[]
  value: string
  set: (s: string) => void
}) {
  const c = useColors()
  return (
    <View style={{ ...row, flexWrap: 'wrap', gap: 8 }}>
      {items.map((s) => (
        <Tap
          key={s}
          on={() => set(s)}
          style={{
            borderRadius: 22,
            paddingHorizontal: 15,
            paddingVertical: 10,
            backgroundColor: s === value ? purple : c.bg,
          }}
        >
          <T size={13} color={s === value ? 'white' : c.ink} b={700}>
            {s}
          </T>
        </Tap>
      ))}
    </View>
  )
}
