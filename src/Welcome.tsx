import React from 'react'
import { View, ScrollView, useWindowDimensions } from 'react-native'
import { Nfc } from 'lucide-react-native'
import { T, Tap, Logo, Btn, Waves, center, between, purple, lime, useColors } from './ui'
import { useApp } from './store'
import type { Open } from './flows'
export function Welcome({ open }: { open: Open }) {
  const s = useApp(),
    c = useColors()
  const wide = useWindowDimensions().width > 800
  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        backgroundColor: c.bg,
        ...center,
        padding: wide ? 36 : 17,
      }}
    >
      <View
        style={{
          maxWidth: 990,
          width: '100%',
          backgroundColor: c.box,
          borderRadius: 30,
          overflow: 'hidden',
          flexDirection: wide ? 'row' : 'column',
        }}
      >
        <View
          style={{
            backgroundColor: '#271858',
            flex: wide ? 1 : undefined,
            minHeight: wide ? 530 : 265,
            padding: 24,
            overflow: 'hidden',
            justifyContent: 'space-between',
          }}
        >
          <Waves theme={1} />
          <Logo inverse />
          <View style={{ ...center, paddingVertical: wide ? 66 : 25 }}>
            <View
              style={{
                width: '79%',
                maxWidth: 310,
                aspectRatio: 1.69,
                borderRadius: 20,
                transform: [{ rotate: '9deg' }, { translateY: -12 }],
                backgroundColor: lime,
                position: 'absolute',
              }}
            />
            <View
              style={{
                width: '82%',
                maxWidth: 320,
                aspectRatio: 1.69,
                justifyContent: 'space-between',
                padding: 18,
                borderRadius: 20,
                transform: [{ rotate: '-7deg' }],
                overflow: 'hidden',
                backgroundColor: purple,
              }}
            >
              <Waves />
              <View style={between}>
                <T color="white" size={17} b={800}>
                  NairaFlow
                </T>
                <Nfc size={22} color="white" />
              </View>
              <View
                style={{ width: 35, height: 25, backgroundColor: '#f4db9c', borderRadius: 6 }}
              />
              <View style={between}>
                <T color="white" b={700}>
                  •••• 2048
                </T>
                <T size={11} b={800} color={lime}>
                  DEMO
                </T>
              </View>
            </View>
          </View>
          <T color="#e9e2ff" size={12} b={700}>
            NGN / PERSONAL FINANCE SIMULATOR
          </T>
        </View>
        <View
          style={{
            flex: wide ? 1 : undefined,
            padding: wide ? 42 : 22,
            justifyContent: 'center',
            gap: 14,
          }}
        >
          <T color={c.accent} size={12} b={800} style={{ letterSpacing: 1.8 }}>
            WELCOME TO NAIRAFLOW
          </T>
          <T b={800} size={wide ? 40 : 30} style={{ lineHeight: wide ? 48 : 37 }}>
            Your money,{'\n'}in your flow.
          </T>
          <T color={c.muted} size={15} style={{ marginBottom: 9 }}>
            Explore payments, track spending and grow savings goals with a practice wallet.
          </T>
          <Btn title="Explore demo" on={() => s.update({ active: 0 })} />
          <Btn title="Create demo profile" alt on={() => open('Create profile')} />
          <Tap on={() => open('Sign in')} style={{ ...center, padding: 6 }}>
            <T color={c.accent} b={800}>
              Sign in to a saved profile
            </T>
          </Tap>
          <T size={12} color={c.muted} style={{ textAlign: 'center' }}>
            Simulated funds only. Profiles stay on this device.
          </T>
        </View>
      </View>
    </ScrollView>
  )
}
