// import { assetRepoManager } from "./assetRepoManager.ts";
import { setupBrowser } from "./browser/browser.ts";
import { cli } from "./cli/cli.ts";
import { normalizePokemonData } from "./crawler/normalizePokemonData.ts";
import { createPokedexCrawler } from "./crawler/pokedexCrawler.ts";
import { createPokemonCrawler } from "./crawler/pokemonCawler.ts";
import { appSettings } from "./settings.ts";

const main = async () => {
  performance.mark("app-start");
  console.log(appSettings.get());
  const { gui } = appSettings.get();
  cli.log.INFO("App initialized.");

  // await assetRepoManager.prepareRepo();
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
  const _normalizedPokemonData = normalizePokemonData(pokemonPageData);
  performance.mark("normalize-end");

  // now that I have raw page data
  // I will split into two lines
  // 1. Images - they need artwork from normalized
  // - download the image
  // - Magick the image into maybe two/three, keep the PNGs
  // - save the image
  // 2. Data - they need to do the last parsing into database acceptable data
  // - sort the data
  // - dont save to JSON - skip it
  // - update the database
  //  --> I need ImageManager
  //  --> Also need Data DatabaseManager

  // await assetRepoManager.updateAssets();

  performance.mark("app-end");
  performance.measure("link", "links-start", "links-end");
  performance.measure("pokemon-data", "pokemon-data-start", "pokemon-data-end");
  performance.measure("normalize", "normalize-start", "normalize-end");
  performance.measure("app", "app-start", "app-end");
  for (const entry of performance.getEntriesByType("measure")) {
    console.log(`${entry.name} took ${(entry.duration / 1000).toFixed(5)} s`);
  }
  return 0;
};

await main();
