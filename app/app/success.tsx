import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuth } from './context/auth';
import { useRouter } from 'expo-router';

export default function SuccessScreen() {
  const { logout } = useAuth();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.text}>✅ Authentication Successful!</Text>
      <Text style={styles.subText}>You are now logged in.</Text>

      <TouchableOpacity style={styles.btn} onPress={logout}>
        <Text style={styles.btnText}>Logout & Test Again</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  text: { fontSize: 24, fontWeight: 'bold', color: '#166534', marginBottom: 10 },
  subText: { fontSize: 16, color: 'gray', marginBottom: 30 },
  btn: { backgroundColor: '#DB4437', paddingVertical: 12, paddingHorizontal: 25, borderRadius: 8 },
  btnText: { color: 'white', fontSize: 16, fontWeight: 'bold' }
});