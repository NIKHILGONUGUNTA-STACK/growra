import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useSegments } from 'expo-router';

const AuthContext = createContext<any>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const checkUser = async () => {
      try {
        // --- ADD THIS LINE TEMPORARILY ---
        await AsyncStorage.removeItem('user'); // <--- FORCE LOGOUT ON RELOAD
        // ---------------------------------
        
        const userData = await AsyncStorage.getItem('user');
        if (userData) {
          setUser(JSON.parse(userData));
        }
      } catch (e) {
        console.error("Failed to load user");
      }
      setLoading(false);
    };
    checkUser();
  }, []);
  

  useEffect(() => {
    if (loading) return;

    // Safety check for segments
    const inAuthGroup = (segments as any)?.[0] === '(auth)';
    
    if (user && inAuthGroup) {
      // CHANGED: Go to Success Page instead of Home
      router.replace('/success' as any); 
    } else if (!user && !inAuthGroup && (segments as any)?.[0] !== 'success') {
      // If not logged in, go to Login
      router.replace('/(auth)/login' as any); 
    }
  }, [user, loading, segments]);

  const login = async (userData: any) => {
    setUser(userData);
    await AsyncStorage.setItem('user', JSON.stringify(userData));
    // CHANGED: Go to Success Page
    router.replace('/success' as any);
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem('user');
    router.replace('/(auth)/login' as any);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);