import { BrowserContext, Page } from "playwright";
import { createPokedexPage } from "./pages/pokedexPage.ts";
import { appSettings } from "../settings.ts";
import { cli } from "../cli/cli.ts";

export async function createPokedexCrawler(context: BrowserContext) {
  const POKEMON_PER_BATCH = 12;
  const PAGE_POOL_SIZE = 6;
  const { startIndex, endIndex } = appSettings.get();
  const parsedEndIndex = await getMaxEndIndex();
  const pokemonLinks: string[] = [];
  const startIndexes: number[] = createIndexPool();
  const pagePool: Page[] = await createPagePool();

  async function crawlPokedexForLinks(): Promise<string[]> {
    cli.log.INFO(`Link crawling started`);
    const tasks = pagePool.map((page) => collectPokemonLinks(page));

    await Promise.all(tasks);

    cli.log.INFO(`Link crawling Ended`);
    return pokemonLinks;
  }

  async function collectPokemonLinks(page: Page) {
    const pokedexPage = createPokedexPage(page);
    await pokedexPage.initialize();

    while (startIndexes.length > 0) {
      const startIndex = startIndexes.pop();
      cli.log.INFO(`Remaining link searches: ${startIndexes.length}`);
      if (!startIndex) break;
      await pokedexPage.searchPokemonInRange(startIndex, parsedEndIndex);
      pokemonLinks.push(...(await pokedexPage.getPokemonLinks()));
    }

    await pokedexPage.deinitialize();
  }

  function createIndexPool(): number[] {
    const indexes: number[] = [];

    const lastBatchIndex = Math.floor(
      (parsedEndIndex - startIndex) / POKEMON_PER_BATCH,
    );
    let currentBatch = 0;
    while (currentBatch <= lastBatchIndex) {
      const currentStartIndex = startIndex + (currentBatch * POKEMON_PER_BATCH);
      indexes.push(currentStartIndex);

      currentBatch += 1;
    }
    cli.log.INFO(`Number of link searches is ${indexes.length}`);
    return indexes;
  }

  async function getMaxEndIndex(): Promise<number> {
    if (endIndex !== 0) return endIndex;
    const pokedexPage = createPokedexPage(await context.newPage());
    await pokedexPage.initialize();
    const parsedEndIndex = await pokedexPage.getDefaultEndIndex();
    await pokedexPage.deinitialize();
    cli.log.INFO(`Selected endIndex from page: ${parsedEndIndex}`);
    return parsedEndIndex;
  }

  async function createPagePool(): Promise<Page[]> {
    const pool: Page[] = [];
    for (let i = 0; i < PAGE_POOL_SIZE; i++) {
      pool.push(await context.newPage());
    }

    return pool;
  }

  return { crawlPokedexForLinks };
}
