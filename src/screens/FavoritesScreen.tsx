import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ImageBackground,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../contexts/AuthProvider";
import { supabase } from "../supabase/supabaseClient";
import { useFocusEffect } from "@react-navigation/native";

const backgroundImage = require("../../assets/rickandmortynight.jpg");

export default function FavoritesScreen({ navigation }: any) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFavorites = async () => {
    if (!user) {
      setFavorites([]);
      return;
    }
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("favorites")
        .select("character_id, character_name, character_image, created_at")
        .eq("profile_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching favorites:", error);
        Alert.alert("Error", "No se pudieron cargar tus favoritos");
        return;
      }

      // Filtrar duplicados por character_id
      const unique = Array.from(
        new Map((data || []).map((fav) => [fav.character_id, fav])).values()
      );
      setFavorites(unique);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addFavorite = async (character: { id: number; name: string; image: string }) => {
    if (!user) {
      Alert.alert("Inicia sesión", "Debes iniciar sesión para agregar favoritos");
      return;
    }

    try {
      const { error } = await supabase
        .from("favorites")
        .upsert(
          [
            {
              profile_id: user.id,
              character_id: character.id,
              character_name: character.name,
              character_image: character.image,
            },
          ],
          { onConflict: ["profile_id", "character_id"] }
        );

      if (error) throw error;

      fetchFavorites();
    } catch (err: any) {
      console.error("Error guardando favorito:", err);
      Alert.alert("Error guardando favorito", err.message || JSON.stringify(err));
    }
  };

  const removeFavorite = async (characterId: number) => {
    Alert.alert(
      "Eliminar favorito",
      "¿Deseas eliminar este personaje de tus favoritos?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            const { error } = await supabase
              .from("favorites")
              .delete()
              .eq("profile_id", user?.id)
              .eq("character_id", characterId);

            if (error) {
              console.error("Error eliminando favorito:", error);
              Alert.alert("Error", "No se pudo eliminar el favorito");
            } else {
              fetchFavorites();
            }
          },
        },
      ]
    );
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchFavorites();
    setRefreshing(false);
  };

  useEffect(() => {
    if (!user) {
      Alert.alert(
        "Inicia sesión",
        "Debes iniciar sesión para ver tus favoritos",
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Iniciar sesión", onPress: () => navigation.navigate("Login") },
        ]
      );
      return;
    }
    fetchFavorites();
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      if (user) fetchFavorites();
    }, [user])
  );

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <TouchableOpacity
        onPress={() =>
          navigation.navigate("CharacterDetail", {
            character: {
              id: item.character_id,
              name: item.character_name,
              image: item.character_image,
            },
          })
        }
      >
        <Image source={{ uri: item.character_image }} style={styles.image} />
      </TouchableOpacity>

      <Text style={styles.name}>{item.character_name}</Text>

      <View style={{ flexDirection: "row" }}>
        <TouchableOpacity
          onPress={() => removeFavorite(item.character_id)}
          style={styles.removeBtn}
        >
          <Ionicons name="trash" size={24} color="#ff4d6d" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <ImageBackground source={backgroundImage} style={{ flex: 1 }} resizeMode="cover">
      <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.5)" }} />

      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Mis Favoritos</Text>
          <TouchableOpacity onPress={fetchFavorites} style={styles.iconBtn}>
            <Ionicons name="refresh" size={20} color="#00ff00" />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <ActivityIndicator size="large" color="#00ff00" />
          </View>
        ) : favorites.length === 0 ? (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <Text style={{ color: "#fff", fontSize: 16 }}>No tienes favoritos aún</Text>
          </View>
        ) : (
          <FlatList
            data={favorites}
            keyExtractor={(item) => item.character_id.toString()}
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 100 }}
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        )}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#00ff00",
    textAlign: "center",
    marginBottom: 10,
    textShadowColor: "#00ff00",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1f2833",
    borderRadius: 20,
    padding: 10,
    marginBottom: 12,
    shadowColor: "#00ff00",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.7,
    shadowRadius: 6,
    elevation: 6,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: "#00ff00",
  },
  name: {
    flex: 1,
    marginLeft: 12,
    fontSize: 18,
    fontWeight: "bold",
    color: "#66fcf1",
  },
  removeBtn: {
    padding: 6,
  },
  iconBtn: {
    marginLeft: 8,
    backgroundColor: "#1f2833",
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#00ff00",
  },
});