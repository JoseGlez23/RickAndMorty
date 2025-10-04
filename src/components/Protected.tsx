// src/components/Protected.tsx
import React from "react";
import { View, ActivityIndicator } from "react-native";
import { useAuth } from "../contexts/AuthProvider";
import { useNavigation } from "@react-navigation/native";

export default function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const navigation = useNavigation();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!user) {
    // redirige a login
    // @ts-ignore
    navigation.navigate("Login");
    return null;
  }

  return <>{children}</>;
}
