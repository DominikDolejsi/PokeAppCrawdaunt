import { NormalizedPokemonData } from "./crawler/normalizePokemonData.ts";

export const sortPokemonData = (
  pokemonData: NormalizedPokemonData[],
): NormalizedPokemonData[] => {
  return pokemonData.toSorted((pokemonA, pokemonB) => {
    const result = pokemonA.index - pokemonB.index;

    if (result === 0) {
      const formA = pokemonA.form;
      const formB = pokemonB.form;
      if (formA === null) return -1;
      if (formB === null) return 1;
      if (formA < formB) -1;
      if (formB < formA) 1;
      return 0;
    }

    return pokemonA.index - pokemonB.index;
  });
};
