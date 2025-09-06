import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView, StyleSheet, View, ActivityIndicator } from "react-native";
import { useAuthStore } from "./src/store/useAuthStore";
import LoginScreen from "./src/screens/LoginScreen";
import SignupScreen from "./src/screens/SignupScreen";
import HomeScreen from "./src/screens/HomeScreen";
import { setBaseUrl } from "./src/services/api";


const Stack = createStackNavigator();

export default function App() {
  const { user, token, isHydrated } = useAuthStore();
  const isAuthenticated = !!token && !!user;
  setBaseUrl("http://192.168.16.133:4000");

  // ⏳ Wait for Zustand hydration before deciding stack
  if (!isHydrated) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#0E7AFE" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <NavigationContainer>
        <StatusBar style="light" />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!isAuthenticated ? (
            // 🔑 Auth Stack
            <>
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Signup" component={SignupScreen} />
            </>
          ) : (
            // 🏠 App Stack
            <Stack.Screen name="Home" component={HomeScreen} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#0E7AFE", // Primary background color
  },
});
