import { BrowserContext } from "playwright";
import { createPokedexPage } from "./pages/pokedex_page.ts";
import { appSettings } from "../settings.ts";
import { cli } from "../cli/cli.ts";

export const createPokedexCrawler = async (context: BrowserContext) => {
  const POKEMON_PER_SEARCH = 12;
  const { startIndex, endIndex } = appSettings.get();
  const pokedexPage = createPokedexPage(await context.newPage());

  const collectedLinks: string[] = [];
  // const collectedPokemon: Pokemon[] = [];

  const collectLinks = async () => {
    await pokedexPage.initialize();

    const endLoop = Math.floor((endIndex - startIndex) / POKEMON_PER_SEARCH);
    let currentLoop = 0;

    cli.log.INFO("Starting link collection.");
    while (currentLoop <= endLoop) {
      const currentStartIndex = startIndex + (currentLoop * POKEMON_PER_SEARCH);
      await pokedexPage.searchPokemonInRange(currentStartIndex, endIndex);
      const links = await pokedexPage.getPokemonLinks();
      collectedLinks.push(...links);

      cli.log.INFO(
        `Collected ${collectLinks.length} links out of ${
          endIndex - startIndex
        }`,
      );

      currentLoop += 1;
    }

    //     collectedPokemon.sort((pokemonA, pokemonB) => {
    //       const result = pokemonA.index - pokemonB.index;
    //
    //       if (result === 0) {
    //         const formA = pokemonA.form;
    //         const formB = pokemonB.form;
    //         if (formA === null) return -1;
    //         if (formB === null) return 1;
    //         if (formA < formB) -1;
    //         if (formB < formA) 1;
    //         return 0;
    //       }
    //
    //       return pokemonA.index - pokemonB.index;
    //     });

    // fileManager.writePokemonJSON(JSON.stringify(collectedPokemon));

    await pokedexPage.deinitialize();
  };

  //   const getPokemonData = async (url: string, page: Page) => {
  //     const pokemonPage = createPokemonPage(page, url);
  //     await pokemonPage.initialize();
  //     const rawPokemonData = await pokemonPage.getPokemon();
  //     await pokemonPage.deinitialize();
  //
  //     const normalizedPokemonData = normalizePokemonData(rawPokemonData);
  //     // normalized Data is usable for download
  //     // also usable for final schema parse into a json data and pushed into array
  //     for (const normalizedPokemon of normalizedPokemonData) {
  //       const jsonPokemonData = pokemonSchema.parse(normalizedPokemon);
  //       const imageBuffer = await downloadImage(normalizedPokemon.artworkSrc);
  //
  //       await fileManager.writeImage(
  //         `./assets/artwork`,
  //         `${normalizedPokemon.artwork}.png`,
  //         imageBuffer,
  //       );
  //     }
  //
  //     return rawPokemonData;
  //   };

  return { collectLinks, collectedLinks };
};
