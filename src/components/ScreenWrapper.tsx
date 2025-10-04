// src/components/ScreenWrapper.tsx
import React from "react";
import { View, ImageBackground, StyleSheet } from "react-native";

interface ScreenWrapperProps {
  children: React.ReactNode;
}

export default function ScreenWrapper({ children }: ScreenWrapperProps) {
  return (
    <ImageBackground
      source={require("../../assets/rick2.jpg")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>{children}</View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)", // oscurece ligeramente para mejor contraste
    padding: 15,
  },
});
