import { useRouter, useLocalSearchParams } from 'expo-router'
import { Shell, tabs } from '../src/App'
export default function Dashboard() {
  const router = useRouter()
  const { tab } = useLocalSearchParams<{ tab: string }>()
  return (
    <Shell
      tab={tabs.find((t) => t === tab) ?? 'Home'}
      go={(next) => router.setParams({ tab: next })}
    />
  )
}
