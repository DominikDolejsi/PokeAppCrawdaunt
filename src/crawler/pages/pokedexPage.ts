import { Page } from "playwright";

export const createPokedexPage = (page: Page) => {
  const url = new URL("https://www.pokemon.com/us/pokedex");
  const selectors = {
    searchResults: "ul.results > li",
  };
  const locators = {
    acceptCookies: page.getByText("Accept All"),
    toggleAdvancedSearch: page.locator("div.filter-toggle-span"),
    advancedSearch: page.locator("a#advSearch"),
    minRange: page.locator("input#minRangeBox"),
    maxRange: page.locator("input#maxRangeBox"),
    pokemonLinks: page.locator("section.pokedex-results a"),
  };

  const initialize = async () => {
    await page.goto(url.href);
    await waitForSearchResults();
  };

  const deinitialize = async () => {
    await page.close();
  };

  const toggleAdvancedSearch = async (state: "Show" | "Hide") => {
    const toggleText = await locators.toggleAdvancedSearch.first()
      .textContent();

    if (!toggleText) {
      // handle
      return;
    }

    if (toggleText.trim() === `${state} Advanced Search`) {
      await locators.toggleAdvancedSearch.first().click();
    }
  };

  const waitForSearchResults = async () => {
    await page.waitForSelector(selectors.searchResults);
  };

  const searchPokemonInRange = async (from: number, to: number) => {
    await toggleAdvancedSearch("Show");
    await locators.maxRange.first().fill(to.toString());
    await locators.minRange.first().fill(from.toString());
    await locators.advancedSearch.first().click();
    await waitForSearchResults();
  };

  const getPokemonLinks = async () => {
    const anchors = await locators.pokemonLinks.all();
    const links: string[] = [];

    for (const anchor of anchors) {
      const href = await anchor.getAttribute("href");
      if (href) {
        links.push(url.origin + href);
      }
    }

    return links;
  };

  const getDefaultEndIndex = async () => {
    await toggleAdvancedSearch("Show");
    const defaultEndIndex = await locators.maxRange.first().inputValue();
    const parseEndIndex = Number(defaultEndIndex);
    return parseEndIndex;
  };

  return {
    page,
    initialize,
    deinitialize,
    getPokemonLinks,
    getDefaultEndIndex,
    searchPokemonInRange,
  };
};
