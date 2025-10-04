// src/navigation/AppNavigator.tsx
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import DrawerNavigator from "./DrawerNavigator";
import CharacterDetailScreen from "../screens/CharacterDetailScreen";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Menú principal con Drawer */}
      <Stack.Screen name="Main" component={DrawerNavigator} />

      {/* Pantalla de login */}
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: true, title: "Iniciar sesión" }}
      />

      {/* Pantalla de registro */}
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ headerShown: true, title: "Registrarse" }}
      />

      {/* Pantalla de detalle de personaje */}
      <Stack.Screen
        name="CharacterDetail"
        component={CharacterDetailScreen}
        options={{ headerShown: true, title: "Detalle" }}
      />
    </Stack.Navigator>
  );
}
