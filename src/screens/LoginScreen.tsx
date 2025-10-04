import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ImageBackground,
  Image,
} from "react-native";
import { supabase } from "../supabase/supabaseClient";
import { Ionicons } from "@expo/vector-icons";
import * as AuthSession from "expo-auth-session";

const backgroundImage = require("../../assets/rickandmortynight.jpg");
const googleLogo = require("../../assets/google.png");
const facebookLogo = require("../../assets/facebook.png");

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // 🔑 Inicio de sesión con email y contraseña
  const signIn = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        Alert.alert("Error", error.message);
        return;
      }

      if (data.user && !data.user.email_confirmed_at) {
        Alert.alert(
          "Confirma tu correo",
          "Revisa tu email y confirma tu cuenta antes de iniciar sesión."
        );
        return;
      }

      navigation.navigate("Main");
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  // 🔑 Inicio con Google / Facebook
  const signInWithProvider = async (provider: "google" | "facebook") => {
    try {
      const redirectUri = AuthSession.makeRedirectUri({
        scheme: "rickandmortyapp", // 👈 corregido (sin useProxy)
      });

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: redirectUri,
        },
      });

      if (error) throw error;
    } catch (err: any) {
      Alert.alert("Error OAuth", err.message || "No se pudo iniciar sesión con OAuth");
    }
  };

  return (
    <ImageBackground source={backgroundImage} style={{ flex: 1 }} resizeMode="cover">
      <View style={styles.overlay} />
      <View style={styles.container}>
        <Text style={styles.title}>Iniciar sesión</Text>

        <TextInput
          placeholder="Email"
          placeholderTextColor="#c5c6c7"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <View style={styles.passwordContainer}>
          <TextInput
            placeholder="Contraseña"
            placeholderTextColor="#c5c6c7"
            style={styles.inputPassword}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeButton}
          >
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={24}
              color="#66fcf1"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.btn} onPress={signIn}>
          <Text style={styles.btnText}>Entrar</Text>
        </TouchableOpacity>

        <View style={styles.socialContainer}>
          <TouchableOpacity
            style={[styles.socialBtn, styles.google]}
            onPress={() => signInWithProvider("google")}
          >
            <Image source={googleLogo} style={styles.socialLogo} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.socialBtn, styles.facebook]}
            onPress={() => signInWithProvider("facebook")}
          >
            <Image source={facebookLogo} style={styles.socialLogo} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate("Register")}
          style={{ marginTop: 16 }}
        >
          <Text style={styles.registerText}>¿No tienes cuenta? Regístrate</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.6)" },
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#00ff00",
    textAlign: "center",
    marginBottom: 24,
    textShadowColor: "#00ff00",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  input: {
    borderWidth: 2,
    borderColor: "#66fcf1",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    color: "#ffffff",
    fontWeight: "bold",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  passwordContainer: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  inputPassword: {
    flex: 1,
    borderWidth: 2,
    borderColor: "#66fcf1",
    padding: 14,
    borderRadius: 12,
    color: "#ffffff",
    fontWeight: "bold",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  eyeButton: { position: "absolute", right: 12 },
  btn: {
    backgroundColor: "#00ff00",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
    shadowColor: "#00ff00",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.7,
    shadowRadius: 6,
    elevation: 6,
  },
  btnText: { fontWeight: "bold", color: "#0b0c10", fontSize: 16 },
  socialContainer: { flexDirection: "row", justifyContent: "center", marginTop: 16 },
  socialBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginHorizontal: 12,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#00ff00",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.7,
    shadowRadius: 6,
    elevation: 6,
  },
  socialLogo: { width: 32, height: 32, resizeMode: "contain" },
  google: { backgroundColor: "#ffffff" },
  facebook: { backgroundColor: "#1877F2" },
  registerText: {
    color: "#66fcf1",
    fontWeight: "bold",
    textAlign: "center",
    textShadowColor: "#00ff00",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
});
