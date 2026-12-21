import { BrowserContext, Page } from "playwright";
import { createPokedexPage } from "./pages/pokedex_page.ts";
import { appSettings } from "../settings.ts";
import { createPokemonPage } from "./pages/pokemon_page.ts";
import { normalizePokemonData } from "./normalizePokemonData.ts";
import { downloadImage } from "../api/imageDownloader.ts";
import { fileManager } from "../fs/file_manager.ts";
import { Pokemon, pokemonSchema } from "../zod-schemas/pokemon_schema.ts";
import { cli } from "../cli/cli.ts";

export const createCrawlOrchestrator = async (context: BrowserContext) => {
  const POKEMON_PER_SEARCH = 12;
  const { startIndex, endIndex } = appSettings.get();
  const pokedexPage = createPokedexPage(await context.newPage());

  const collectedPokemon: Pokemon[] = [];

  const start = async () => {
    await pokedexPage.initialize();
    cli.log.INFO("Pokedex page initialized.");

    const endLoop = Math.floor((endIndex - startIndex) / POKEMON_PER_SEARCH);
    let currentLoop = 0;

    while (currentLoop <= endLoop) {
      const currentStartIndex = startIndex + (currentLoop * POKEMON_PER_SEARCH);
      await pokedexPage.searchPokemonInRange(currentStartIndex, endIndex);
      const links = await pokedexPage.getPokemonLinks();

      // creating tasks for pokemon page
      const tasks = links.map(async (link) =>
        getPokemonData(link, await context.newPage())
      );
      await Promise.all(tasks);

      cli.log.INFO(`Current pokemon index ${currentStartIndex}.`);

      currentLoop += 1;
    }

    collectedPokemon.sort((pokemonA, pokemonB) => {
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

    fileManager.writePokemonJSON(JSON.stringify(collectedPokemon));

    await pokedexPage.deinitialize();
  };

  const getPokemonData = async (url: string, page: Page) => {
    const pokemonPage = createPokemonPage(page, url);
    await pokemonPage.initialize();
    const rawPokemonData = await pokemonPage.getPokemon();
    await pokemonPage.deinitialize();

    const normalizedPokemonData = normalizePokemonData(rawPokemonData);
    // normalized Data is usable for download
    // also usable for final schema parse into a json data and pushed into array
    for (const normalizedPokemon of normalizedPokemonData) {
      const jsonPokemonData = pokemonSchema.parse(normalizedPokemon);
      const imageBuffer = await downloadImage(normalizedPokemon.artworkSrc);

      await fileManager.writeImage(
        `./assets/artwork`,
        `${normalizedPokemon.artwork}.png`,
        imageBuffer,
      );

      collectedPokemon.push(jsonPokemonData);
    }

    return rawPokemonData;
  };

  return { start };
};
