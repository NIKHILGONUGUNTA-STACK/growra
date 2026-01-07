import React from 'react';
import { Tabs } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons'; // We use this for icons

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ 
      tabBarActiveTintColor: '#22c55e', // Green when selected
      tabBarInactiveTintColor: 'gray',
      headerShown: false, // Hides the top bar (we will make our own)
    }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <FontAwesome name="home" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Market',
          tabBarIcon: ({ color }) => <FontAwesome name="shopping-basket" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}