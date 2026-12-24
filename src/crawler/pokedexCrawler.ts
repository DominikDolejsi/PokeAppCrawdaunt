import { BrowserContext, Page } from "playwright";
import { createPokedexPage } from "./pages/pokedex_page.ts";
import { appSettings } from "../settings.ts";

export async function createPokedexCrawler(context: BrowserContext) {
  const POKEMON_PER_BATCH = 12;
  const PAGE_POOL_SIZE = 6;
  const { startIndex, endIndex } = appSettings.get();
  const pokemonLinks: string[] = [];
  const startIndexes: number[] = createIndexPool();
  const pagePool: Page[] = await createPagePool();

  async function crawlPokedexForLinks(): Promise<string[]> {
    const tasks = pagePool.map((page) => collectPokemonLinks(page));

    await Promise.all(tasks);

    return pokemonLinks;
  }

  async function collectPokemonLinks(page: Page) {
    const pokedexPage = createPokedexPage(page);
    await pokedexPage.initialize();

    while (startIndexes.length > 0) {
      const startIndex = startIndexes.pop();
      console.log("taking index: ", startIndex);
      if (!startIndex) break;
      await pokedexPage.searchPokemonInRange(startIndex, endIndex);
      pokemonLinks.push(...(await pokedexPage.getPokemonLinks()));
    }

    await pokedexPage.deinitialize();
  }

  function createIndexPool(): number[] {
    const indexes: number[] = [];
    const lastBatchIndex = Math.floor(
      (endIndex - startIndex) / POKEMON_PER_BATCH,
    );
    let currentBatch = 0;
    while (currentBatch <= lastBatchIndex) {
      const currentStartIndex = startIndex + (currentBatch * POKEMON_PER_BATCH);
      indexes.push(currentStartIndex);

      currentBatch += 1;
    }
    return indexes;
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
