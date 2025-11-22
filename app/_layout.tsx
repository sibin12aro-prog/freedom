import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack>
        {/* The Index screen (/) is the splash page/landing page */}
        <Stack.Screen name="index" options={{ headerShown: false }} /> 
        
        {/* Authentication Screens (Login/Signup) do not show a navigation header */}
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false }} />
        
        {/* Home Screen */}
        <Stack.Screen name="home" options={{ headerShown: false }} /> 
        
        {/* Category screens are within the stack but we manage their headers inside the component */}
        <Stack.Screen name="add-category" options={{ headerShown: false }} />
        <Stack.Screen name="category-detail" options={{ headerShown: false }} />
        
        {/* Add more screens here */}
      </Stack>
    </>
  );
}