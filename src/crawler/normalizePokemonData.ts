import { generationMapping } from "../types.ts";
import { PokemonPageData } from "./pages/pokemon_page.types.ts";

export const normalizePokemonData = (
  rawData: PokemonPageData[],
): NormalizedData => {
  const pokemonData: NormalizedPokemonData[] = rawData.map((rawPokemonData) => {
    const name = getName(rawPokemonData.title);
    const index = getIndex(rawPokemonData.title);
    const form = getForm(rawPokemonData.form, name);
    const category = rawPokemonData.category;
    const gender = getGender(
      rawPokemonData.maleCount,
      rawPokemonData.femaleCount,
    );
    const generation = getGeneration(index, form);
    const flavor_text = rawPokemonData.flavorText;
    const type = rawPokemonData.types;
    const artwork = getArtworkFileName(index, name, form);

    return {
      name,
      index,
      form,
      category,
      gender,
      generation,
      flavor_text,
      type,
      artwork,
    };
  });

  const imageData: NormalizedImageData[] = rawData.map((rawPokemonData) => {
    const name = getName(rawPokemonData.title);
    const index = getIndex(rawPokemonData.title);
    const form = getForm(rawPokemonData.form, name);
    const artwork = getArtworkFileName(index, name, form);
    const artworkSrc = rawPokemonData.artworkSrc;
    return {
      artwork,
      artworkSrc,
    };
  });

  return { pokemonData, imageData };
};

const getName = (title: string): string => {
  const titleArray = title.trim().split("#");
  return titleArray[0].replaceAll(/[♀♂]/g, "").trim();
};

const getIndex = (title: string): number => {
  const titleArray = title.trim().split("#");
  return Number(titleArray[1]);
};

const getForm = (form: string | null, name: string): string | null => {
  const formName = form ? form : name;

  const normalizedForm = formName.replace(name, "").replaceAll("(", "")
    .replaceAll(")", "")
    .replaceAll("  ", " ")
    .toLowerCase().trim()
    .replace("alolan form", "alolan");

  return normalizedForm ? normalizedForm : null;
};

const getGender = (male: number, female: number): number => {
  const gender = male + female;
  if (gender === 2) return 3;
  if (male) return 1;
  if (female) return 2;
  return 0;
};

const getGeneration = (index: number, form: string | null): string => {
  for (const gen in generationMapping) {
    const { max, min, forms } = generationMapping[gen];

    if (form && forms?.includes(form)) {
      return gen;
    }

    if (index >= min && index <= max) {
      return gen;
    }
  }

  return "0";
};

const getArtworkFileName = (
  index: number,
  name: string,
  form: string | null,
) => {
  const formattedForm = form ? "-" + form.replaceAll(" ", "_") : "";
  return `${index}-${name.toLowerCase()}${formattedForm}`;
};

export type NormalizedPokemonData = {
  name: string;
  index: number;
  category: string;
  form: string | null;
  gender: number;
  generation: string;
  type: string[];
  flavor_text: string[];
  artwork: string;
};

export type NormalizedImageData = {
  artwork: string;
  artworkSrc: string;
};

type NormalizedData = {
  pokemonData: NormalizedPokemonData[];
  imageData: NormalizedImageData[];
};
