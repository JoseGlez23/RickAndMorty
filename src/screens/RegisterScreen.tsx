// src/screens/RegisterScreen.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ImageBackground,
  Image,
  ScrollView,
} from "react-native";
import { supabase } from "../supabase/supabaseClient";
import { Ionicons } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import * as AuthSession from "expo-auth-session";

WebBrowser.maybeCompleteAuthSession();

const backgroundImage = require("../../assets/rickandmortynight.jpg");
const googleLogo = require("../../assets/google.png");
const facebookLogo = require("../../assets/facebook.png");

export default function RegisterScreen({ navigation }: any) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState("rick_avatar.jpg");

  const avatars = [
    { id: "rick_avatar.jpg", source: require("../../assets/rick_avatar.jpg") },
    { id: "morty_avatar.jpg", source: require("../../assets/morty_avatar.jpg") },
    { id: "jerry_avatar.webp", source: require("../../assets/jerry_avatar.webp") },
    { id: "summer_avatar.webp", source: require("../../assets/summer_avatar.webp") },
  ];

  const isPasswordValid = (pass: string) => {
    const minLength = /.{8,}/;
    const hasUppercase = /[A-Z]/;
    const hasNumber = /\d/;
    return minLength.test(pass) && hasUppercase.test(pass) && hasNumber.test(pass);
  };

  const signUp = async () => {
    if (!username.trim()) {
      Alert.alert("Error", "Debes ingresar un nombre de usuario");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Las contraseñas no coinciden");
      return;
    }

    if (!isPasswordValid(password)) {
      Alert.alert(
        "Contraseña inválida",
        "La contraseña debe tener mínimo 8 caracteres, al menos una letra mayúscula y un número."
      );
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        Alert.alert("Error", error.message);
        return;
      }

      if (data.user) {
        const { error: profileError } = await supabase
          .from("profiles")
          .insert([
            {
              id: data.user.id,
              username: username.trim(),
              email: email.trim(),
              avatar_url: selectedAvatar,
            },
          ]);

        if (profileError) console.error("Error creando perfil:", profileError);
      }

      Alert.alert(
        "Registro exitoso",
        "Revisa tu correo para confirmar la cuenta."
      );
      navigation.navigate("Login");
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  // ---------------- GOOGLE AUTH CORREGIDO ----------------
  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: "244516468005-a74jd9c8j03njed6u5qtuph80bl7j4ca.apps.googleusercontent.com",
    redirectUri: AuthSession.makeRedirectUri({ useProxy: true }), // Expo proxy maneja redirección
  });

  useEffect(() => {
    if (response?.type === "success") {
      const { authentication } = response;

      // Supabase maneja automáticamente la sesión con el access token
      supabase.auth.signInWithOAuth({
        provider: "google",
        options: { accessToken: authentication?.accessToken },
      }).then(async ({ data, error }) => {
        if (error) {
          Alert.alert("Error OAuth", error.message);
          return;
        }

        if (data.user) {
          // Crear perfil solo si no existe
          const { data: existingProfile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", data.user.id)
            .single();

          if (!existingProfile) {
            await supabase.from("profiles").insert([
              {
                id: data.user.id,
                username: data.user.user_metadata.full_name || "Usuario",
                email: data.user.email,
                avatar_url: "rick_avatar.jpg",
              },
            ]);
          }

          navigation.navigate("Main");
        }
      });
    }
  }, [response]);
  // --------------------------------------------------------

  // ---------------- FACEBOOK AUTH (SIN CAMBIOS) ----------------
  const signUpWithProvider = async (provider: "facebook") => {
    try {
      const redirectTo = "https://giyrkjzwmkhetajpudce.supabase.co/auth/v1/callback";

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo },
      });

      if (error) {
        Alert.alert("Error OAuth", error.message || "No se pudo iniciar OAuth");
        return;
      }

      supabase.auth.onAuthStateChange(async (event, session) => {
        const user = session?.user;
        if (user) {
          const { data: existingProfile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

          if (!existingProfile) {
            await supabase.from("profiles").insert([
              {
                id: user.id,
                username: user.user_metadata.full_name || "Usuario",
                email: user.email,
                avatar_url: "rick_avatar.jpg",
              },
            ]);
          }

          navigation.navigate("Main");
        }
      });
    } catch (err: any) {
      Alert.alert("Error OAuth", err.message || "No se pudo iniciar OAuth");
    }
  };
  // --------------------------------------------------------

  return (
    <ImageBackground
      source={backgroundImage}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <View style={styles.overlay} />
      <ScrollView contentContainerStyle={styles.container}>
        {/* --- CONTENIDO EXISTENTE DEL FORMULARIO --- */}
        <Text style={styles.title}>Registrarse</Text>

        <TextInput
          placeholder="Nombre de usuario"
          placeholderTextColor="#c5c6c7"
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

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

        <View style={styles.passwordContainer}>
          <TextInput
            placeholder="Confirmar contraseña"
            placeholderTextColor="#c5c6c7"
            style={styles.inputPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showConfirm}
          />
          <TouchableOpacity
            onPress={() => setShowConfirm(!showConfirm)}
            style={styles.eyeButton}
          >
            <Ionicons
              name={showConfirm ? "eye-off-outline" : "eye-outline"}
              size={24}
              color="#66fcf1"
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.subtitle}>Selecciona un avatar</Text>
        <View style={styles.avatarContainer}>
          {avatars.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.avatarOption,
                selectedAvatar === item.id && {
                  borderColor: "#00ff00",
                  borderWidth: 3,
                },
              ]}
              onPress={() => setSelectedAvatar(item.id)}
            >
              <Image
                source={item.source}
                style={styles.avatarImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.btn} onPress={signUp}>
          <Text style={styles.btnText}>Registrarse</Text>
        </TouchableOpacity>

        <View style={styles.socialContainer}>
          <TouchableOpacity
            style={[styles.socialBtn, styles.google]}
            onPress={() => promptAsync()}
          >
            <Image source={googleLogo} style={styles.socialLogo} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.socialBtn, styles.facebook]}
            onPress={() => signUpWithProvider("facebook")}
          >
            <Image source={facebookLogo} style={styles.socialLogo} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate("Login")}
          style={{ marginTop: 16 }}
        >
          <Text style={styles.registerText}>
            ¿Ya tienes cuenta? Inicia sesión
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </ImageBackground>
  );
}

// --- ESTILOS SE MANTIENEN IGUALES ---
const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.6)" },
  container: { justifyContent: "center", padding: 20, paddingBottom: 50 },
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
  subtitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 12,
    marginTop: 10,
    textAlign: "center",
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
  avatarContainer: { flexDirection: "row", justifyContent: "center", marginBottom: 16 },
  avatarOption: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginHorizontal: 8,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 0,
    borderColor: "transparent",
  },
  avatarImage: {
    width: 66,
    height: 66,
    borderRadius: 33,
  },
});
