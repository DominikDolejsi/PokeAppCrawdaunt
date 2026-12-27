import { setupBrowser } from "./browser/browser.ts";
import { cli } from "./cli/cli.ts";
import { normalizePokemonData } from "./crawler/normalizePokemonData.ts";
import { createPokedexCrawler } from "./crawler/pokedexCrawler.ts";
import { createPokemonCrawler } from "./crawler/pokemonCawler.ts";
import { appSettings } from "./settings.ts";
import { imageAssetPipeline } from "./imageAssetPipeline.ts";
import { sortPokemonData } from "./sortPokemonData.ts";
import { pokemonDataSchema } from "./zod-schemas/pokemon_schema.ts";
import { cleanDatabase, createPokemon } from "./api/pokemonApi.ts";

const main = async () => {
  performance.mark("app-start");
  console.log(appSettings.get());
  const { gui } = appSettings.get();
  cli.log.INFO("App initialized.");

  const { context, closeBrowser } = await setupBrowser(!gui);

  const pokedexCrawler = await createPokedexCrawler(context);
  performance.mark("links-start");
  const pokemonLinks = await pokedexCrawler.crawlPokedexForLinks();
  performance.mark("links-end");

  const pokemonCrawler = await createPokemonCrawler(pokemonLinks, context);
  performance.mark("pokemon-data-start");
  const pokemonPageData = await pokemonCrawler.crawlPokemonData();
  performance.mark("pokemon-data-end");

  await closeBrowser();

  performance.mark("normalize-start");
  const { imageData, pokemonData } = normalizePokemonData(pokemonPageData);
  performance.mark("normalize-end");

  performance.mark("image-pipeline-start");
  await imageAssetPipeline(imageData);
  performance.mark("image-pipeline-end");

  performance.mark("data-pipeline-start");
  const sortedPokemonData = sortPokemonData(pokemonData);
  const parsedPokemonData = pokemonDataSchema.parse(sortedPokemonData);
  await cleanDatabase();
  await createPokemon(parsedPokemonData);
  performance.mark("data-pipeline-end");

  performance.mark("app-end");
  performance.measure("link", "links-start", "links-end");
  performance.measure("pokemon-data", "pokemon-data-start", "pokemon-data-end");
  performance.measure("normalize", "normalize-start", "normalize-end");
  performance.measure(
    "image-pipeline",
    "image-pipeline-start",
    "image-pipeline-end",
  );
  performance.measure(
    "data-pipeline",
    "data-pipeline-start",
    "data-pipeline-end",
  );
  performance.measure("app", "app-start", "app-end");
  for (const entry of performance.getEntriesByType("measure")) {
    console.log(`${entry.name} took ${(entry.duration / 1000).toFixed(5)} s`);
  }
  return 0;
};

await main();
