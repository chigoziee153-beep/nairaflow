import React, { useEffect, useState, ReactNode } from 'react'
import { View, ScrollView, useWindowDimensions, ActivityIndicator } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import { useFonts } from 'expo-font'
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated'
import {
  House,
  UserRound,
  History as Clock,
  WalletCards,
  Bell,
  Target,
  Moon,
  EyeOff,
  Pencil,
  RotateCcw,
  Trash2,
  Sun,
  ShieldCheck,
} from 'lucide-react-native'
import { useApp, useAccount } from './store'
import {
  T,
  Tap,
  Title,
  Box,
  Item,
  Logo,
  Option,
  Btn,
  between,
  center,
  purple,
  useColors,
} from './ui'
import { cash } from './ledger'
import { FlowSheet, Flow, Open } from './flows'
import { History, Balance, Actions, GoalRow, Spending, Cards } from './panels'
import { Welcome } from './Welcome'
export const tabs = ['Home', 'Activity', 'Savings', 'Cards', 'Profile'] as const
type Tab = (typeof tabs)[number]
type Nav = { tab: Tab; go: (t: Tab) => void }
export function Provider({ children }: { children: ReactNode }) {
  const s = useApp(),
    c = useColors()
  const [loaded, err] = useFonts({
    Man500: require('@expo-google-fonts/manrope/500Medium/Manrope_500Medium.ttf'),
    Man600: require('@expo-google-fonts/manrope/600SemiBold/Manrope_600SemiBold.ttf'),
    Man700: require('@expo-google-fonts/manrope/700Bold/Manrope_700Bold.ttf'),
    Man800: require('@expo-google-fonts/manrope/800ExtraBold/Manrope_800ExtraBold.ttf'),
  })
  useEffect(() => {
    void s.load()
  }, [])
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <StatusBar style={s.dark ? 'light' : 'dark'} />
        {s.warning && (
          <T color={c.bad}>Storage unavailable or unreadable. Changes may be temporary.</T>
        )}
        {s.ready && (loaded || err) ? (
          children
        ) : (
          <View style={{ ...center, flex: 1 }}>
            <ActivityIndicator color={purple} />
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
export function WebApp() {
  const [tab, go] = useState<Tab>('Home')
  return (
    <Provider>
      <Shell tab={tab} go={go} />
    </Provider>
  )
}
function Navigation({ tab, go, wide }: { wide: boolean } & Nav) {
  const c = useColors()
  return (
    <View
      style={{
        backgroundColor: c.box,
        flexDirection: wide ? 'column' : 'row',
        padding: wide ? 21 : 6,
        paddingVertical: wide ? 32 : 9,
        gap: wide ? 10 : 0,
        width: wide ? 226 : '100%',
        borderColor: c.line,
        borderTopWidth: wide ? 0 : 1,
        borderRightWidth: wide ? 1 : 0,
      }}
    >
      {wide && (
        <View style={{ marginBottom: 38 }}>
          <Logo />
        </View>
      )}
      {tabs.map((t, i) => {
        const Icon = [House, Clock, Target, WalletCards, UserRound][i]
        const active = tab === t
        return (
          <Tap
            key={t}
            on={() => go(t)}
            style={{
              ...center,
              flex: wide ? undefined : 1,
              flexDirection: wide ? 'row' : 'column',
              gap: wide ? 14 : 4,
              padding: wide ? 15 : 4,
              justifyContent: wide ? 'flex-start' : 'center',
              borderRadius: 15,
              backgroundColor: active && wide ? c.soft : 'transparent',
            }}
          >
            <Icon
              size={22}
              color={active ? c.accent : c.muted}
              strokeWidth={active ? 2.5 : 1.8}
            />
            <T
              size={wide ? 15 : 11}
              b={active ? 800 : 600}
              color={active ? c.accent : c.muted}
            >
              {t}
            </T>
          </Tap>
        )
      })}
      {wide && (
        <View style={{ marginTop: 'auto', gap: 8, padding: 10 }}>
          <ShieldCheck color={c.accent} />
          <T b={800}>Practice wallet</T>
          <T size={12} color={c.muted}>
            Simulated money only. Your data stays on this device.
          </T>
        </View>
      )}
    </View>
  )
}
export function Shell({ tab, go }: Nav) {
  const s = useApp(),
    a = useAccount(),
    c = useColors(),
    w = a.wallet
  const [sheet, setSheet] = useState<{ flow: Flow; id?: string }>()
  const open: Open = (flow, id) => setSheet({ flow, id })
  const width = useWindowDimensions().width,
    wide = width >= 990,
    split = width >= 780
  const initials = a.name
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
  const out = () => {
    go('Home')
    s.update({ active: -1 })
  }
  const goals = (
    <Box>
      <Title
        text="Savings goals"
        action={tab === 'Home' ? 'View all' : '+ New goal'}
        on={() => (tab === 'Home' ? go('Savings') : open('New goal'))}
      />
      {w.goals.slice(0, tab === 'Home' ? 2 : undefined).map((g) => (
        <GoalRow key={g.id} g={g} open={open} />
      ))}
      {!w.goals.length && <Btn title="Create a savings goal" on={() => open('New goal')} />}
    </Box>
  )
  const recent = (
    <Box style={{ gap: 6 }}>
      <Title text="Recent activity" action="View all" on={() => go('Activity')} />
      {w.history.slice(0, 5).map((tx) => (
        <Item key={tx.id} tx={tx} on={() => open('Receipt', tx.id)} />
      ))}
    </Box>
  )
  const gap = wide ? 22 : 16
  const two = (left: ReactNode, right: ReactNode) => (
    <View style={{ flexDirection: split ? 'row' : 'column', gap }}>
      <View style={{ flex: split ? 1.45 : undefined, gap }}>{left}</View>
      <View style={{ flex: split ? 1 : undefined, gap }}>{right}</View>
    </View>
  )
  function page() {
    switch (tab) {
      case 'Home':
        return two(
          <>
            <Balance open={open} />
            <Actions open={open} />
            {recent}
          </>,
          <>
            <Spending />
            {goals}
          </>,
        )
      case 'Activity':
        return two(<History open={open} />, <Spending />)
      case 'Cards':
        return (
          <>
            <Cards />
            <Btn
              title={a.frozen ? 'Card frozen' : 'Simulate card purchase'}
              disabled={a.frozen}
              on={() => open('Card purchase')}
            />
          </>
        )
      case 'Savings':
        return (
          <>
            <Box>
              <T color={c.muted}>Total saved</T>
              <T b={800} size={28}>
                {a.hidden ? '••••••' : cash(w.goals.reduce((x, g) => x + g.saved, 0))}
              </T>
              <T color={c.muted}>Select a goal to add funds or return money to your wallet.</T>
            </Box>
            {goals}
          </>
        )
      case 'Profile':
        return (
          <>
            <Box>
              <Title text={a.name} />
              <Option icon={Pencil} label="Edit profile" on={() => open('Edit profile')} />
              <Option
                icon={s.dark ? Sun : Moon}
                label={s.dark ? 'Use light mode' : 'Use dark mode'}
                on={() => s.update({ dark: !s.dark })}
              />
              <Option
                icon={EyeOff}
                label={a.hidden ? 'Show balances' : 'Hide balances'}
                on={() => s.edit({ hidden: !a.hidden })}
              />
              <Option icon={RotateCcw} label="Reset demo" on={() => open('Reset demo')} />
              <Option icon={Trash2} label="Delete profile" on={() => open('Delete profile')} />
              <Btn alt title="Sign out" on={out} />
            </Box>
            <Box>
              <Title text="About this demo" />
              <T color={c.muted}>NairaFlow 1.0 · Chigozie Emmanuel</T>
              <T color={c.muted}>
                All balances, payments, cards and mobile plans are simulated. Local profiles
                are accessible to anyone using this device. Use fictional details only.
              </T>
            </Box>
          </>
        )
    }
  }
  return (
    <>
      {s.active < 0 ? (
        <Welcome open={open} />
      ) : (
        <View style={{ flex: 1, flexDirection: wide ? 'row' : 'column' }}>
          {wide && <Navigation {...{ tab, go, wide }} />}
          <ScrollView
            key={tab}
            contentContainerStyle={{
              alignItems: 'center',
              paddingHorizontal: wide ? 34 : 16,
              paddingTop: wide ? 32 : 18,
              paddingBottom: 36,
            }}
          >
            <View
              style={{
                width: '100%',
                maxWidth: tab === 'Home' || tab === 'Activity' ? 1080 : 620,
                gap,
              }}
            >
              <View style={between}>
                <View style={{ flex: 1, gap: 2 }}>
                  <T color={c.muted} b={700} size={12}>
                    {tab === 'Home' ? 'NairaFlow  /  Demo wallet' : 'NairaFlow  /  Demo'}
                  </T>
                  <T one b={800} size={wide ? 29 : 22}>
                    {tab === 'Home' ? 'Hello, ' + a.name.split(' ')[0] : tab}
                  </T>
                </View>
                <Tap
                  label="Notifications"
                  on={() => open('Notifications')}
                  style={{
                    ...center,
                    width: 42,
                    height: 42,
                    backgroundColor: c.box,
                    borderRadius: 30,
                  }}
                >
                  <Bell color={c.ink} size={21} />
                  {a.seen !== w.history[0].id && (
                    <View
                      style={{
                        position: 'absolute',
                        right: 10,
                        top: 8,
                        width: 9,
                        height: 9,
                        backgroundColor: '#fc676f',
                        borderRadius: 8,
                        borderWidth: 1,
                        borderColor: c.box,
                      }}
                    />
                  )}
                </Tap>
                <Tap
                  label="Open profile"
                  on={() => go('Profile')}
                  style={{
                    ...center,
                    borderRadius: 28,
                    backgroundColor: '#d5f594',
                    width: 43,
                    height: 43,
                  }}
                >
                  <T b={800} color="#293e14">
                    {initials}
                  </T>
                </Tap>
              </View>
              <Animated.View
                entering={FadeInDown.duration(260).reduceMotion(ReduceMotion.System)}
                style={{ gap }}
              >
                {page()}
              </Animated.View>
            </View>
          </ScrollView>
          {!wide && <Navigation {...{ tab, go, wide }} />}
        </View>
      )}
      {sheet && (
        <FlowSheet
          {...sheet}
          close={() => {
            if (sheet.flow === 'Delete profile') go('Home')
            setSheet(undefined)
          }}
        />
      )}
    </>
  )
}
