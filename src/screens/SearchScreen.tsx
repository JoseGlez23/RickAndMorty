import React, { useState } from "react";
import { View, Text, TextInput, FlatList, Image, TouchableOpacity, StyleSheet, ImageBackground } from "react-native";
import axios from "axios";
import { Character } from "../types/character";

export default function SearchScreen({ navigation }: any) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Character[]>([]);
  const [loading, setLoading] = useState(false);

  const searchCharacters = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await axios.get(`https://rickandmortyapi.com/api/character/?name=${query}`);
      setResults(res.data.results || []);
    } catch (error) {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const backgroundImage = require("../../assets/rickandmortynight.jpg"); 

  return (
    <ImageBackground
      source={backgroundImage}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      {/* Overlay semitransparente para mejor contraste */}
      <View style={styles.overlay}>
        <Text style={styles.title}>🔎 Buscar personaje</Text>
        <TextInput
          style={styles.input}
          placeholder="Escribe un nombre (ej. Rick)"
          placeholderTextColor="#c5c6c7"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={searchCharacters}
        />
        {loading ? (
          <Text style={styles.loading}>Buscando...</Text>
        ) : (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.card}
                onPress={() => navigation.navigate("CharacterDetail", { character: item })}
              >
                <Image source={{ uri: item.image }} style={styles.image} />
                <Text style={styles.name}>{item.name}</Text>
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  overlay: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: "rgba(0, 0, 0, 0.6)" // oscurece la imagen y deja ver los textos
  },
  title: { 
    fontSize: 22, 
    fontWeight: "bold", 
    marginBottom: 10, 
    color: "#66fcf1",
    textAlign: "center"
  },
  input: {
    borderWidth: 1,
    borderColor: "#66fcf1",
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
    color: "#fff"
  },
  loading: { 
    textAlign: "center", 
    marginTop: 20, 
    fontSize: 16, 
    color: "#fff"
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    padding: 10,
    backgroundColor: "#1f2833",
    borderRadius: 10,
  },
  image: { 
    width: 50, 
    height: 50, 
    borderRadius: 25, 
    marginRight: 10, 
    borderWidth: 2,
    borderColor: "#00ff00"
  },
  name: { 
    fontSize: 16, 
    fontWeight: "600",
    color: "#66fcf1"
  },
});
