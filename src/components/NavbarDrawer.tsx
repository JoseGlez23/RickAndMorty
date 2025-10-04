// src/components/NavbarDrawer.tsx
import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity, ImageBackground } from "react-native";
import { DrawerContentScrollView, DrawerItemList } from "@react-navigation/drawer";
import { useAuth } from "../contexts/AuthProvider";

export default function NavbarDrawer(props: any) {
  const { user, profile, signOut } = useAuth();

  const username = profile?.username || "Invitado";

  // Mapear imágenes locales
  const avatarMap: Record<string, any> = {
    "rick_avatar.jpg": require("../../assets/rick_avatar.jpg"),
    "morty_avatar.jpg": require("../../assets/morty_avatar.jpg"),
    "jerry_avatar.webp": require("../../assets/jerry_avatar.webp"),
    "summer_avatar.webp": require("../../assets/summer_avatar.webp"),
  };

  // ✅ Detectar si es un avatar local o una URL pública
  let avatar: any;
  if (profile?.avatar_url) {
    if (avatarMap[profile.avatar_url]) {
      avatar = avatarMap[profile.avatar_url]; // imagen local
    } else {
      avatar = { uri: profile.avatar_url }; // URL pública de Supabase
    }
  } else {
    avatar = require("../../assets/rick_avatar.jpg"); // fallback
  }

  return (
    <ImageBackground
      source={require("../../assets/rick2.jpg")}
      style={styles.background}
      resizeMode="cover"
    >
      <DrawerContentScrollView {...props}>
        <View style={styles.header}>
          <Image source={avatar} style={styles.avatar} />
          <Text style={styles.username}>{username}</Text>
        </View>

        <DrawerItemList {...props} />

        {user ? (
          <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
            <Text style={styles.logoutText}>Cerrar sesión</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.loginButton} onPress={() => props.navigation.navigate("Login")}>
            <Text style={styles.loginText}>Iniciar sesión</Text>
          </TouchableOpacity>
        )}
      </DrawerContentScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, width: "100%", height: "100%" },
  header: { alignItems: "center", padding: 20, borderBottomWidth: 1, borderBottomColor: "#ccc" },
  avatar: { width: 80, height: 80, borderRadius: 40 },
  username: { marginTop: 10, fontSize: 16, fontWeight: "bold", color: "#000000ff" },
  logoutButton: { padding: 15, margin: 20, backgroundColor: "#e74c3c", borderRadius: 8 },
  logoutText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  loginButton: { padding: 15, margin: 20, backgroundColor: "#000", borderRadius: 8 },
  loginText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
});
