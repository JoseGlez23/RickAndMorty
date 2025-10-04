import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ImageBackground,
  Alert,
} from "react-native";
import axios from "axios";
import { Character } from "../types/character";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../contexts/AuthProvider";
import { supabase } from "../supabase/supabaseClient";

const backgroundImage = require("../../assets/rickandmortynight.jpg");

export default function HomeScreen({ navigation }: any) {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "grid2" | "grid3">("list");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  const [totalPages, setTotalPages] = useState(1);
  const [favorites, setFavorites] = useState<{ [key: number]: boolean }>({});

  const { user } = useAuth();

  useEffect(() => {
    fetchAllCharacters();
    if (user) fetchFavorites();
  }, [user]);

  const sortCharacters = (chars: Character[]) =>
    chars.sort((a, b) => a.name.localeCompare(b.name));

  const fetchAllCharacters = async () => {
    try {
      setLoading(true);
      let allChars: Character[] = [];
      let page = 1;
      let totalApiPages = 1;

      do {
        const res = await axios.get(
          `https://rickandmortyapi.com/api/character?page=${page}`
        );
        allChars = allChars.concat(res.data.results);
        totalApiPages = res.data.info.pages;
        page++;
      } while (page <= totalApiPages);

      // Elimina duplicados por id
      const uniqueChars = Array.from(
        new Map(allChars.map((c) => [c.id, c])).values()
      );

      const sortedChars = sortCharacters(uniqueChars);
      setCharacters(sortedChars);
      setTotalPages(Math.ceil(sortedChars.length / itemsPerPage));
    } catch (err) {
      console.error("Error fetching characters:", err);
      setCharacters([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const fetchFavorites = async () => {
    if (!user) {
      setFavorites({});
      return;
    }

    const { data, error } = await supabase
      .from("favorites")
      .select("character_id")
      .eq("profile_id", user.id);

    if (error) {
      console.error("Error fetching favorites:", error);
      return;
    }

    const favMap: { [key: number]: boolean } = {};
    data?.forEach((f: any) => {
      favMap[f.character_id] = true;
    });

    setFavorites(favMap);
  };

  // Toggle favorito: like y dislike
  const toggleFavorite = async (character: Character) => {
    if (!user) {
      Alert.alert("Inicia sesión", "Debes iniciar sesión para guardar favoritos.", [
        { text: "Cancelar", style: "cancel" },
        { text: "Iniciar sesión", onPress: () => navigation.navigate("Login") },
      ]);
      return;
    }

    try {
      // Revisar si ya existe el favorito
      const { data: existing } = await supabase
        .from("favorites")
        .select("id")
        .eq("profile_id", user.id)
        .eq("character_id", character.id)
        .maybeSingle();

      if (existing) {
        // Si ya es favorito, eliminarlo (dislike)
        await supabase
          .from("favorites")
          .delete()
          .eq("id", existing.id);

        setFavorites((prev) => {
          const newFavs = { ...prev };
          delete newFavs[character.id];
          return newFavs;
        });
      } else {
        // Insertar nuevo favorito (like)
        await supabase.from("favorites").insert([
          {
            profile_id: user.id,
            character_id: character.id,
            character_name: character.name,
            character_image: character.image,
          },
        ]);
        setFavorites((prev) => ({ ...prev, [character.id]: true }));
      }
    } catch (err) {
      console.error("Error guardando favorito:", err);
    }
  };

  const numColumns = viewMode === "list" ? 1 : viewMode === "grid2" ? 2 : 3;

  const handleCharacterPress = (character: Character) => {
    if (!user) {
      Alert.alert(
        "Inicia sesión",
        "Debes iniciar sesión para ver la información del personaje.",
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Iniciar sesión", onPress: () => navigation.navigate("Login") },
        ]
      );
      return;
    }
    navigation.navigate("CharacterDetail", { character });
  };

  const renderItem = ({ item }: { item: Character }) => {
    const isFav = favorites[item.id] || false;

    if (viewMode === "list") {
      return (
        <View style={styles.listCard}>
          <TouchableOpacity onPress={() => handleCharacterPress(item)}>
            <Image source={{ uri: item.image }} style={styles.listImage} />
          </TouchableOpacity>
          <View style={styles.listInfo}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.species}>
              {item.species} · {item.status}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.favBtn}
            onPress={() => toggleFavorite(item)}
          >
            <Ionicons name={isFav ? "heart" : "heart-outline"} size={28} color="#ff0000" />
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={[styles.gridCard, { flex: 1 / numColumns, margin: 6 }]}>
        <TouchableOpacity onPress={() => handleCharacterPress(item)}>
          <Image source={{ uri: item.image }} style={styles.gridImage} />
        </TouchableOpacity>
        <Text style={styles.name}>{item.name}</Text>
        <TouchableOpacity
          style={styles.favBtn}
          onPress={() => toggleFavorite(item)}
        >
          <Ionicons name={isFav ? "heart" : "heart-outline"} size={28} color="#ff0000" />
        </TouchableOpacity>
      </View>
    );
  };

  const paginatedCharacters = characters.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <ImageBackground source={backgroundImage} style={{ flex: 1 }} resizeMode="cover">
      <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.5)" }} />
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>🛸 Multiverso de Rick & Morty</Text>
        </View>

        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={() => fetchFavorites()} style={styles.iconBtn}>
            <Ionicons name="refresh" size={20} color="#00ff00" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setViewMode("list")} style={styles.iconBtn}>
            <Ionicons name="list" size={20} color={viewMode === "list" ? "#00ff00" : "#8b9a9a"} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setViewMode("grid2")} style={styles.iconBtn}>
            <Ionicons name="grid" size={20} color={viewMode === "grid2" ? "#00ff00" : "#8b9a9a"} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setViewMode("grid3")} style={styles.iconBtn}>
            <Ionicons name="apps" size={20} color={viewMode === "grid3" ? "#00ff00" : "#8b9a9a"} />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <ActivityIndicator size="large" color="#00ff00" />
          </View>
        ) : (
          <FlatList
            data={paginatedCharacters}
            key={numColumns}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            numColumns={numColumns}
            contentContainerStyle={styles.list}
          />
        )}

        <View style={styles.paginationContainer}>
          <TouchableOpacity
            style={[styles.pageBtnContainer, currentPage === 1 && styles.disabledBtn]}
            disabled={currentPage === 1}
            onPress={() => setCurrentPage((p) => Math.max(1, p - 1))}
          >
            <Text style={styles.pageBtnText}>⬅️ Anterior</Text>
          </TouchableOpacity>

          <Text style={styles.pageNumber}>Página {currentPage} / {totalPages}</Text>

          <TouchableOpacity
            style={[styles.pageBtnContainer, currentPage === totalPages && styles.disabledBtn]}
            disabled={currentPage === totalPages}
            onPress={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          >
            <Text style={styles.pageBtnText}>Siguiente ➡️</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15 },
  headerRow: { marginBottom: 6 },
  headerButtons: { flexDirection: "row", justifyContent: "center", alignItems: "center", marginBottom: 12, gap: 10 },
  title: { fontSize: 26, fontWeight: "bold", color: "#00ff00", textAlign: "center", marginBottom: 5, textShadowColor: "#00ff00", textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 6 },
  listCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#1f2833", borderRadius: 20, padding: 10, marginBottom: 12, shadowColor: "#00ff00", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.7, shadowRadius: 6, elevation: 6 },
  listImage: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: "#00ff00" },
  listInfo: { marginLeft: 15 },
  gridCard: { backgroundColor: "#1f2833", borderRadius: 20, padding: 10, alignItems: "center", shadowColor: "#00ff00", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.7, shadowRadius: 6, elevation: 6 },
  gridImage: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: "#00ff00", marginBottom: 10 },
  name: { fontSize: 18, fontWeight: "bold", color: "#66fcf1", textAlign: "center" },
  species: { fontSize: 14, color: "#c5c6c7", marginTop: 4, textAlign: "center" },
  list: { paddingBottom: 100 },
  iconBtn: { backgroundColor: "#1f2833", padding: 8, borderRadius: 8, borderWidth: 1, borderColor: "#00ff00" },
  paginationContainer: { position: "absolute", bottom: 12, left: 12, right: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#1f2833", padding: 10, borderRadius: 12, shadowColor: "#00ff00", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.7, shadowRadius: 6, elevation: 6 },
  pageBtnContainer: { paddingHorizontal: 15, paddingVertical: 8, backgroundColor: "#0b0c10", borderRadius: 8 },
  pageBtnText: { color: "#66fcf1", fontWeight: "bold", fontSize: 16 },
  disabledBtn: { opacity: 0.5 },
  pageNumber: { color: "#ffffff", fontWeight: "bold" },
  favBtn: { position: "absolute", top: 6, right: 6 },
});