import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Link, router } from 'expo-router';

export default function ModalScreen() {
  const handleLogout = () => {
    // In a real app, delete the token here
    router.replace("/"); // Go back to login
  };

  return (
    <View style={styles.container}>
      <View style={styles.line} />
      <Text style={styles.title}>My Profile</Text>
      
      <View style={styles.infoBox}>
        <Text style={styles.label}>Name</Text>
        <Text style={styles.value}>Nikhil Farmer</Text>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.label}>Location</Text>
        <Text style={styles.value}>Ongole, AP</Text>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>

      <Link href="../" style={{ marginTop: 20, textAlign: 'center', color: 'blue' }}>
        Close
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 20, backgroundColor: 'white' },
  line: { width: 50, height: 5, backgroundColor: '#e2e8f0', borderRadius: 10, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 40 },
  infoBox: { width: '100%', borderBottomWidth: 1, borderBottomColor: '#f1f5f9', paddingVertical: 15 },
  label: { fontSize: 14, color: '#64748b' },
  value: { fontSize: 18, color: '#0f172a', fontWeight: '500' },
  logoutButton: { marginTop: 50, backgroundColor: '#ef4444', paddingVertical: 15, paddingHorizontal: 40, borderRadius: 10, width: '100%', alignItems: 'center' },
  logoutText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});