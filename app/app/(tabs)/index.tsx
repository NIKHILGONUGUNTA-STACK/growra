import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import axios from 'axios';
import { useRouter } from 'expo-router';

export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1=Phone, 2=OTP
  const [loading, setLoading] = useState(false);
  const router = useRouter(); 

  // YOUR LAPTOP IP
  const API_URL = "http://10.193.254.37:5000/api/auth"; 

  const handleLogin = async () => {
    if(!phone) return Alert.alert("Error", "Enter Phone Number");
    setLoading(true);

    try {
      // 1. Check if user exists
      const check = await axios.post(`${API_URL}/check-user`, { phone });
      
      if (check.data.exists) {
        // 2. User Exists -> Send OTP to their Email
        const response = await axios.post(`${API_URL}/send-otp`, { phone });
        setLoading(false);
        Alert.alert("OTP Sent", `Check your registered Email: ${response.data.email}`);
        setStep(2);
      } else {
        // 3. User New -> Go to Signup
        setLoading(false);
        Alert.alert("Welcome!", "Please create your account first.");
        router.push("/signup" as any);
      }

    } catch (error) {
      setLoading(false);
      console.log(error);
      Alert.alert("Error", "Could not connect to server.");
    }
  };

  const verifyOtp = async () => {
    try {
      await axios.post(`${API_URL}/verify`, { phone, otp });
      router.replace('/(tabs)'); 
    } catch (error) {
      Alert.alert("Error", "Invalid OTP");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>🌱 Growra</Text>
      <Text style={styles.tagline}>Smart Farming for India</Text>
      
      <View style={styles.card}>
        {step === 1 ? (
          <>
            <Text style={styles.label}>Mobile Number</Text>
            <TextInput
              style={styles.input}
              placeholder="9999999999"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
            <TouchableOpacity style={styles.button} onPress={handleLogin}>
              {loading ? <ActivityIndicator color="white"/> : <Text style={styles.buttonText}>Continue</Text>}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.label}>Enter Email OTP</Text>
            <TextInput
              style={styles.input}
              placeholder="XXXX"
              keyboardType="number-pad"
              value={otp}
              onChangeText={setOtp}
            />
            <TouchableOpacity style={styles.button} onPress={verifyOtp}>
              <Text style={styles.buttonText}>Login</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1e293b', justifyContent: 'center', alignItems: 'center' },
  logo: { fontSize: 48, fontWeight: 'bold', color: '#4ade80', marginBottom: 5 },
  tagline: { fontSize: 16, color: '#94a3b8', marginBottom: 40 },
  card: { width: '85%', backgroundColor: 'white', borderRadius: 20, padding: 30, elevation: 10 },
  label: { fontSize: 14, color: '#64748b', marginBottom: 10, fontWeight: '600' },
  input: { backgroundColor: '#f8fafc', height: 55, borderRadius: 10, paddingHorizontal: 15, fontSize: 18, marginBottom: 25, borderWidth: 1, borderColor: '#e2e8f0' },
  button: { backgroundColor: '#16a34a', height: 55, borderRadius: 10, justifyContent: 'center', alignItems: 'center', shadowColor: '#16a34a', shadowOpacity: 0.4, shadowRadius: 10, elevation: 5 },
  buttonText: { color: 'white', fontSize: 18, fontWeight: 'bold' }
});