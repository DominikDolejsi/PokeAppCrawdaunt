import { PokemonDB } from "../types.ts";
import { Pokemon } from "../zod-schemas/pokemon_schema.ts";
import { api } from "./api.ts";

const pokemonRequest = async <T>(
  path: string,
  init: RequestInit,
): Promise<T> => {
  const url = `${Deno.env.get("API")}${path}`;
  const data = await api<T>(url, init);

  return data as Promise<T>;
};

export const getAllPokemon = (): Promise<PokemonDB[]> => {
  const getAllOptions: RequestInit = { method: "GET" };

  return pokemonRequest<PokemonDB[]>(
    "/pokemon?limit=0",
    getAllOptions,
  );
};

export const deletePokemon = (deleteIds: string[]) => {
  const deleteOptions: RequestInit = {
    method: "DELETE",
    body: JSON.stringify({ pokemonIds: deleteIds }),
  };

  return pokemonRequest(
    "/pokemon",
    deleteOptions,
  );
};

export const cleanDatabase = async () => {
  const getAllData = await getAllPokemon();

  const deleteIds = getAllData.map((pokemon) => pokemon._id);

  if (deleteIds.length > 0) {
    deletePokemon(deleteIds);
  }
};

export const createPokemon = (pokemonData: Pokemon[]) => {
  const createOptions: RequestInit = {
    method: "POST",
    body: JSON.stringify(pokemonData),
  };

  return pokemonRequest("/pokemon", createOptions);
};
