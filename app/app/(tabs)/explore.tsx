import React from 'react';
import { StyleSheet, Text, View, FlatList } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

const MARKET_PRICES = [
  { id: '1', item: 'Tomato', price: '₹40/kg', trend: 'up' },
  { id: '2', item: 'Onion', price: '₹25/kg', trend: 'down' },
  { id: '3', item: 'Cotton', price: '₹6,500/q', trend: 'stable' },
  { id: '4', item: 'Rice', price: '₹2,100/q', trend: 'up' },
];

export default function ExploreScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Live Mandi Prices</Text>
      <Text style={styles.subtitle}>Market rates near Ongole</Text>

      <FlatList
        data={MARKET_PRICES}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.iconName}>
              <View style={styles.dot} />
              <Text style={styles.itemName}>{item.item}</Text>
            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.price}>{item.price}</Text>
              <FontAwesome 
                name={item.trend === 'up' ? 'arrow-up' : item.trend === 'down' ? 'arrow-down' : 'minus'} 
                size={14} 
                color={item.trend === 'up' ? 'green' : item.trend === 'down' ? 'red' : 'gray'} 
                style={{ marginLeft: 8 }}
              />
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 20, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#0f172a' },
  subtitle: { fontSize: 14, color: '#64748b', marginBottom: 30 },
  row: { backgroundColor: 'white', padding: 20, marginBottom: 10, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 1 },
  iconName: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#22c55e', marginRight: 15 },
  itemName: { fontSize: 18, fontWeight: '600', color: '#334155' },
  priceContainer: { flexDirection: 'row', alignItems: 'center' },
  price: { fontSize: 18, fontWeight: 'bold', color: '#0f172a' },
});