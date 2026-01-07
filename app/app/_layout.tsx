import { Stack } from 'expo-router';
import { AuthProvider } from './context/auth';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        {/* The Gatekeeper */}
        <Stack.Screen name="index" />
        
        {/* The Auth Screens */}
        <Stack.Screen name="(auth)" />
        
        {/* The Success Screen */}
        <Stack.Screen name="success" />
        
        {/* The Tabs (Hidden until we allow them) */}
        <Stack.Screen name="(tabs)" />
      </Stack>
    </AuthProvider>
  );
}