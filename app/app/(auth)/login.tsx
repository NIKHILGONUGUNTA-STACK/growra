import { makeRedirectUri } from 'expo-auth-session';
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/auth';   
import { FontAwesome5, FontAwesome } from '@expo/vector-icons';
import axios from 'axios';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';

WebBrowser.maybeCompleteAuthSession(); // Required for Web/Popup

const COLORS = { primary: '#166534', google: '#DB4437', facebook: '#1877F2', text: '#1e293b', gray: '#cbd5e1', bg: '#ffffff' };

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const API_URL = "http://10.193.254.37:5000/api/auth"; 

 const redirectUri = makeRedirectUri({
    scheme: 'growra'
  });

  console.log("---------------");
  console.log("👉 THIS IS YOUR REDIRECT LINK:");
  console.log(redirectUri);
  console.log("---------------");
  // --------------------------------------------------

  // --- 1. GOOGLE SETUP ---
  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: "143309771524-nnuqdu95ahbq2vhdmi8r67l49jne4s42.apps.googleusercontent.com", 
    redirectUri: redirectUri // <--- ADD THIS LINE
  });

  // --- 2. LISTEN FOR SUCCESS ---r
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

  const handleLogin = async () => {
    if(!email || !password) return Alert.alert("Missing Input", "Please enter email and password");
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/login`, { email, password });
      setLoading(false);
      if (res.data.success) login(res.data.user);
    } catch (error: any) {
      setLoading(false);
      Alert.alert("Login Failed", error.response?.data?.error || "Server Error");
    }
  };
      
        

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        <View style={styles.header}>
          <FontAwesome5 name="tractor" size={50} color={COLORS.primary} />
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue to Growra</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Email Address</Text>
          <TextInput 
            style={styles.input} 
            placeholder="farmer@gmail.com" 
            placeholderTextColor="#94a3b8"
            value={email} onChangeText={setEmail} 
            autoCapitalize="none" keyboardType="email-address"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput 
            style={styles.input} 
            placeholder="••••••••" 
            placeholderTextColor="#94a3b8"
            value={password} onChangeText={setPassword} 
            secureTextEntry
          />

          <TouchableOpacity onPress={() => Alert.alert("Reset", "Coming Soon")}>
            <Text style={styles.forgot}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin}>
            {loading ? <ActivityIndicator color="white"/> : <Text style={styles.btnText}>Log In</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.divider}>
          <View style={styles.line} /><Text style={styles.orText}>Or continue with</Text><View style={styles.line} />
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

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
            <Text style={styles.link}>Sign Up</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}
 
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { flexGrow: 1, padding: 25, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 40 },
  title: { fontSize: 28, fontWeight: 'bold', color: COLORS.text, marginTop: 15 },
  subtitle: { fontSize: 16, color: '#64748b', marginTop: 5 },
  form: { width: '100%' },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 8, marginTop: 10 },
  input: { height: 55, backgroundColor: '#f8fafc', borderRadius: 12, paddingHorizontal: 15, fontSize: 16, borderWidth: 1, borderColor: '#e2e8f0', color: COLORS.text },
  forgot: { alignSelf: 'flex-end', color: COLORS.primary, marginTop: 10, fontWeight: '600' },
  primaryBtn: { backgroundColor: COLORS.primary, height: 55, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 25, shadowColor: COLORS.primary, shadowOpacity: 0.2, shadowRadius: 5, elevation: 3 },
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