import React, { useEffect } from "react";
import { View, Text, Image, StyleSheet, ScrollView, Alert } from "react-native";
import { useAuth } from "../contexts/AuthProvider";

export default function CharacterDetailScreen({ route, navigation }: any) {
  const { character } = route.params;
  const { user, loading } = useAuth();

  useEffect(() => {
    // Espera a que termine la carga de usuario
    if (!loading && !user) {
      Alert.alert("Acceso denegado", "Debes iniciar sesión para ver los detalles");
      navigation.navigate("Login");
    }
  }, [user, loading]);

  if (!user) return null; // No renderiza nada hasta que haya usuario

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Image source={{ uri: character.image }} style={styles.image} />
        <Text style={styles.name}>{character.name}</Text>
        <Text style={styles.species}>
          {character.species} - {character.status}
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>🛸 Información</Text>
        <Text style={styles.infoText}>
          <Text style={styles.label}>Género: </Text>
          {character.gender}
        </Text>
        <Text style={styles.infoText}>
          <Text style={styles.label}>Origen: </Text>
          {character.origin?.name}
        </Text>
        <Text style={styles.infoText}>
          <Text style={styles.label}>Ubicación: </Text>
          {character.location?.name}
        </Text>
        <Text style={styles.infoText}>
          <Text style={styles.label}>Apariciones: </Text>
          {character.episode?.length} episodios
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0b0c10",
    padding: 20,
  },
  card: {
    backgroundColor: "#1f2833",
    borderRadius: 20,
    padding: 15,
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#00ff00",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.7,
    shadowRadius: 6,
    elevation: 6,
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 3,
    borderColor: "#00ff00",
    marginBottom: 15,
  },
  name: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#66fcf1",
    textAlign: "center",
  },
  species: {
    fontSize: 16,
    color: "#c5c6c7",
    marginTop: 5,
    textAlign: "center",
  },
  infoCard: {
    backgroundColor: "#1f2833",
    borderRadius: 15,
    padding: 15,
    shadowColor: "#00ff00",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 4,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#00ff00",
    marginBottom: 10,
    textAlign: "center",
  },
  infoText: {
    fontSize: 16,
    color: "#c5c6c7",
    marginBottom: 8,
  },
  label: {
    fontWeight: "bold",
    color: "#66fcf1",
  },
});
