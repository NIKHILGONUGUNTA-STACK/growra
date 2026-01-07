import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/auth';
import { FontAwesome5, FontAwesome } from '@expo/vector-icons';
import axios from 'axios';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';

WebBrowser.maybeCompleteAuthSession();

const COLORS = { primary: '#166534', google: '#DB4437', facebook: '#1877F2', text: '#1e293b', bg: '#ffffff' };

export default function SignupScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', mobile: '', country: 'India', otp: '', password: '' });

  const API_URL = "http://10.193.254.37:5000/api/auth";

  // --- 1. GOOGLE SETUP ---
  const [request, response, promptAsync] = Google.useAuthRequest({
    // PASTE YOUR CLIENT ID HERE!
    clientId: "143309771524-nnuqdu95ahbq2vhdmi8r67l49jne4s42.apps.googleusercontent.com", 
  });

  // --- 2. LISTEN FOR SUCCESS ---
  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      fetchGoogleUser(authentication?.accessToken);
    }
  }, [response]);

  // --- 3. GET USER & SEND TO BACKEND ---
  const fetchGoogleUser = async (token: any) => {
    setLoading(true);
    try {
      const googleRes = await fetch("https://www.googleapis.com/userinfo/v2/me", {
         headers: { Authorization: `Bearer ${token}` }
      });
      const googleUser = await googleRes.json();

      const res = await axios.post(`${API_URL}/google`, {
        email: googleUser.email,
        name: googleUser.name,
        googleId: googleUser.id,
        photo: googleUser.picture
      });

      if (res.data.success) {
        login(res.data.user);
      }
    } catch (error) {
       Alert.alert("Google Login Failed", "Could not verify with server.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if(!form.email || !form.fullName || !form.mobile) return Alert.alert("Missing Info", "Please fill all details");
    setLoading(true);
    try {
      await axios.post(`${API_URL}/signup-init`, { email: form.email });
      setLoading(false);
      setStep(2);
    } catch (err: any) {
      setLoading(false);
      Alert.alert("Failed", err.response?.data?.error || "Server Error");
    }
  };

  const handleRegister = async () => {
    if (!form.otp || !form.password) return Alert.alert("Missing Info", "Enter OTP and Password");
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/signup-complete`, form);
      if (res.data.success) {
        setLoading(false);
        login(res.data.user); 
      }
    } catch (err: any) {
      setLoading(false);
      Alert.alert("Registration Failed", err.response?.data?.error || "Invalid OTP");
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        <View style={styles.header}>
          <FontAwesome5 name="tractor" size={40} color={COLORS.primary} />
          <Text style={styles.title}>Create Account</Text>
        </View>

        {step === 1 ? (
          <>
            <View style={styles.form}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput style={styles.input} placeholder="Nikhil Gonugunta" value={form.fullName} onChangeText={t => setForm({...form, fullName: t})} />

              <Text style={styles.label}>Email Address</Text>
              <TextInput style={styles.input} placeholder="farmer@gmail.com" keyboardType="email-address" autoCapitalize="none" value={form.email} onChangeText={t => setForm({...form, email: t})} />

              <Text style={styles.label}>Mobile Number</Text>
              <TextInput style={styles.input} placeholder="9999999999" keyboardType="phone-pad" value={form.mobile} onChangeText={t => setForm({...form, mobile: t})} />

              <TouchableOpacity style={styles.primaryBtn} onPress={handleSendOtp}>
                {loading ? <ActivityIndicator color="white"/> : <Text style={styles.btnText}>Continue & Send OTP</Text>}
              </TouchableOpacity>
            </View>

            <View style={styles.divider}>
              <View style={styles.line} /><Text style={styles.orText}>Or signup with</Text><View style={styles.line} />
            </View>

            {/* --- GOOGLE BUTTON WITH ONPRESS --- */}
            <TouchableOpacity 
              style={[styles.socialBtn, { borderColor: '#e2e8f0' }]}
              onPress={() => promptAsync()}
            >
              <FontAwesome name="google" size={20} color={COLORS.google} />
              <Text style={[styles.socialText, {color: COLORS.text}]}>Continue with Google</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.socialBtn, { backgroundColor: COLORS.facebook, borderColor: COLORS.facebook, marginTop: 15 }]}>
              <FontAwesome name="facebook" size={20} color="white" />
              <Text style={[styles.socialText, {color: 'white'}]}>Continue with Facebook</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.stepInfo}>We sent a 6-digit code to {form.email}</Text>
            
            <Text style={styles.label}>Enter OTP</Text>
            <TextInput style={[styles.input, {fontSize: 22, letterSpacing: 5, textAlign: 'center'}]} placeholder="XXXXXX" keyboardType="number-pad" maxLength={6} onChangeText={t => setForm({...form, otp: t})} />

            <Text style={styles.label}>Create Password</Text>
            <TextInput style={styles.input} placeholder="••••••••" secureTextEntry onChangeText={t => setForm({...form, password: t})} />

            <TouchableOpacity style={styles.primaryBtn} onPress={handleRegister}>
              {loading ? <ActivityIndicator color="white"/> : <Text style={styles.btnText}>Verify & Create Account</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setStep(1)} style={{marginTop: 20}}>
               <Text style={{textAlign: 'center', color: '#64748b'}}>Change Email?</Text>
            </TouchableOpacity>
          </>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
            <Text style={styles.link}>Sign In</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { flexGrow: 1, padding: 25, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 30 },
  title: { fontSize: 26, fontWeight: 'bold', color: COLORS.text, marginTop: 10 },
  stepInfo: { textAlign: 'center', color: '#64748b', marginBottom: 20, fontSize: 14 },
  form: { width: '100%' },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 8, marginTop: 15 },
  input: { height: 55, backgroundColor: '#f8fafc', borderRadius: 12, paddingHorizontal: 15, fontSize: 16, borderWidth: 1, borderColor: '#e2e8f0', color: COLORS.text },
  primaryBtn: { backgroundColor: COLORS.primary, height: 55, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 30, shadowColor: COLORS.primary, shadowOpacity: 0.2, shadowRadius: 5, elevation: 3 },
  btnText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 30 },
  line: { flex: 1, height: 1, backgroundColor: '#e2e8f0' },
  orText: { marginHorizontal: 10, color: '#64748b', fontSize: 14 },
  socialBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 55, borderRadius: 12, borderWidth: 1 },
  socialText: { marginLeft: 10, fontSize: 16, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 40 },
  footerText: { color: '#64748b', fontSize: 16 },
  link: { color: COLORS.primary, fontWeight: 'bold', fontSize: 16 }
});