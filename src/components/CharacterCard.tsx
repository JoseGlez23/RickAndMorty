import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { Character } from "../types/character";

interface Props {
  character: Character;
  onPress: () => void;
}

const CharacterCard: React.FC<Props> = ({ character, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image
        source={{ uri: character.image || "https://via.placeholder.com/150" }}
        style={styles.image}
      />
      <Text style={styles.name}>{character.name}</Text>
      <Text>{character.species}</Text>
      <Text>{character.status}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 150,
    margin: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
  },
  image: { width: 120, height: 120, borderRadius: 8 },
  name: { fontWeight: "bold", marginTop: 5, textAlign: "center" },
});

export default CharacterCard;
