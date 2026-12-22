import { BrowserContext, Page } from "playwright";
import { createPokemonPage } from "./pages/pokemon_page.ts";
import { PokemonPageData } from "./pages/pokemon_page.types.ts";

export async function createPokemonCrawler(
  urls: string[],
  context: BrowserContext,
) {
  const PAGE_POOL_SIZE = 6;
  const pokemonLinks: string[] = [...urls];
  const pagePool: Page[] = await createPagePool();
  const pokemonPageData: PokemonPageData[] = [];

  async function crawlPokemonData() {
    const tasks = pagePool.map((page) => collectPokemonData(page));

    await Promise.all(tasks);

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
      console.log("Taking link: ", pokemonLink);
      if (!pokemonLink) break;
      await pokemonPage.initialize(pokemonLink);
      const pokemonPageData = await pokemonPage.getPokemon();
      pokemonPageData.push(...pokemonPageData);
    }

    await pokemonPage.deinitialize();
  }

  return { crawlPokemonData };
}
