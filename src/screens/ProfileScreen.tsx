// src/screens/ProfileScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
  ImageBackground,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../contexts/AuthProvider";

const backgroundImage = require("../../assets/rickandmortynight.jpg");

// Avatares predefinidos
const avatarOptions = {
  rick: require("../../assets/rick_avatar.jpg"),
  morty: require("../../assets/morty_avatar.jpg"),
  jerry: require("../../assets/jerry_avatar.webp"),
  summer: require("../../assets/summer_avatar.webp"),
};

export default function ProfileScreen() {
  const { profile, updateProfile } = useAuth();
  const [isModalVisible, setModalVisible] = useState(false);
  const [isEditingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState(profile?.username || "");

  // Cambiar avatar desde lista predefinida
  const handleSelectAvatar = async (avatarKey: keyof typeof avatarOptions) => {
    const avatarUri = Image.resolveAssetSource(avatarOptions[avatarKey]).uri;

    await updateProfile({ avatar_url: avatarUri });
    setModalVisible(false);
    Alert.alert("✅ Avatar actualizado");
  };

  // Cambiar nombre de usuario
  const handleSaveName = async () => {
    if (!newName.trim()) {
      Alert.alert("Error", "El nombre no puede estar vacío");
      return;
    }
    await updateProfile({ username: newName.trim() });
    setEditingName(false);
    Alert.alert("✅ Nombre actualizado");
  };

  return (
    <ImageBackground source={backgroundImage} style={styles.background}>
      <View style={styles.overlay} />

      <View style={styles.container}>
        {/* Email (solo lectura) */}
        <Text style={styles.email}>{profile?.email || "Sin correo"}</Text>

        {/* Avatar */}
        <View style={styles.avatarWrapper}>
          <Image
            source={
              profile?.avatar_url
                ? { uri: profile.avatar_url }
                : avatarOptions.rick
            }
            style={styles.avatar}
          />
          <TouchableOpacity
            style={styles.editAvatarBtn}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="pencil" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Nombre */}
        <View style={styles.nameWrapper}>
          {isEditingName ? (
            <View style={styles.editNameRow}>
              <TextInput
                style={styles.input}
                value={newName}
                onChangeText={setNewName}
                placeholder="Nuevo nombre"
                placeholderTextColor="#aaa"
              />
              <TouchableOpacity onPress={handleSaveName} style={styles.saveBtn}>
                <Ionicons name="checkmark" size={22} color="#0f0" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.nameRow}>
              <Text style={styles.username}>
                {profile?.username || "Sin nombre"}
              </Text>
              <TouchableOpacity onPress={() => setEditingName(true)}>
                <Ionicons name="pencil" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* Modal de selección de avatar */}
      <Modal visible={isModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Elige tu avatar</Text>
            <View style={styles.avatarGrid}>
              {Object.entries(avatarOptions).map(([key, img]) => (
                <TouchableOpacity
                  key={key}
                  onPress={() => handleSelectAvatar(key as keyof typeof avatarOptions)}
                >
                  <Image source={img} style={styles.modalAvatar} />
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={{ color: "#fff" }}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, resizeMode: "cover" },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  email: {
    color: "#bbb",
    fontSize: 14,
    marginBottom: 10,
  },
  avatarWrapper: {
    position: "relative",
    marginBottom: 15,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: "#0f0",
  },
  editAvatarBtn: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: "#333",
    borderRadius: 15,
    padding: 5,
  },
  nameWrapper: {
    alignItems: "center",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  username: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  editNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: {
    backgroundColor: "#222",
    color: "#fff",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    width: 180,
  },
  saveBtn: {
    padding: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalContent: {
    backgroundColor: "#1f2833",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    width: 280,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0f0",
    marginBottom: 15,
  },
  avatarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    width: "100%",
    marginBottom: 15,
  },
  modalAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: "#0f0",
    margin: 5,
  },
  closeBtn: {
    backgroundColor: "#444",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
});
