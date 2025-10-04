import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";

interface PaginationProps {
  onPrev: () => void;
  onNext: () => void;
}

export default function Pagination({ onPrev, onNext }: PaginationProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={onPrev}>
        <Text style={styles.buttonText}>Anterior</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={onNext}>
        <Text style={styles.buttonText}>Siguiente</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "rgba(0, 0, 0, 0.6)", // fondo semitransparente
    padding: 10,
    borderRadius: 10,
    marginVertical: 10,
    marginHorizontal: 20,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    backgroundColor: "#66fcf1", // color de los botones
    borderRadius: 10,
  },
  buttonText: {
    color: "#0b0c10",
    fontWeight: "bold",
  },
});
