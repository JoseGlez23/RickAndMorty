import { Character } from "../types/character";

const BASE_URL = "https://rickandmortyapi.com/api";

export const fetchCharacters = async (page = 1, filters = {}) => {
  const query = new URLSearchParams({ page: page.toString(), ...filters }).toString();
  const res = await fetch(`${BASE_URL}/character?${query}`);
  const data = await res.json();
  return data;
};

export const fetchCharacterById = async (id: number): Promise<Character> => {
  const res = await fetch(`${BASE_URL}/character/${id}`);
  const data = await res.json();
  return data;
};
