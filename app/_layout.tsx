import { Stack } from 'expo-router'
import { Provider } from '../src/App'
export default function Layout() {
  return (
    <Provider>
      <Stack screenOptions={{ headerShown: false, animation: 'none' }} />
    </Provider>
  )
}
