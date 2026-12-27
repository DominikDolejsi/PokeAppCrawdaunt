import { BrowserContext, Page } from "playwright";
import { createPokemonPage } from "./pages/pokemonPage.ts";
import { PokemonPageData } from "./pages/pokemonPage.types.ts";
import { cli } from "../cli/cli.ts";

export async function createPokemonCrawler(
  urls: string[],
  context: BrowserContext,
) {
  const PAGE_POOL_SIZE = 6;
  const pokemonLinks: string[] = [...urls];
  const pagePool: Page[] = await createPagePool();
  const pokemonPageData: PokemonPageData[] = [];

  async function crawlPokemonData() {
    cli.log.INFO(`Pokemon crawlinkg started`);
    cli.log.INFO(`Number of pokemon links: ${pokemonLinks.length}`);
    const tasks = pagePool.map((page) => collectPokemonData(page));

    await Promise.all(tasks);

    cli.log.INFO(`Pokemon crawling ended`);
    return pokemonPageData;
  }

  async function createPagePool(): Promise<Page[]> {
    const pool: Page[] = [];
    for (let i = 0; i < PAGE_POOL_SIZE; i++) {
      pool.push(await context.newPage());
    }

    return pool;
  }

  async function collectPokemonData(page: Page) {
    const pokemonPage = createPokemonPage(page);

    while (pokemonLinks.length > 0) {
      const pokemonLink = pokemonLinks.pop();
      cli.log.INFO(`Remaining pokemon searches: ${pokemonLinks.length}`);
      if (!pokemonLink) break;
      await pokemonPage.initialize(pokemonLink);
      const pokemonData = await pokemonPage.getPokemon();
      pokemonPageData.push(...pokemonData);
    }

    await pokemonPage.deinitialize();
  }

  return { crawlPokemonData };
}
