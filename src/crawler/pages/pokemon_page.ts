import { Locator, Page } from "playwright";
import { cli } from "../../cli/cli.ts";
import { PokemonPageData } from "./pokemon_page.types.ts";

export const createPokemonPage = (page: Page) => {
  const selectors = {
    femaleIcon: "i.icon_female_symbol",
    maleIcon: "i.icon_male_symbol",
    loaded: "div.profile-images img",
  };
  const locators = {
    acceptCookies: page.getByText("Accept All"),
    title: page.locator("div.pokedex-pokemon-pagination-title div"),
    // vv-form specific-vv
    forms: page.locator("select#formes option"),
    artworks: page.locator("div.profile-images img"),
    categories: page.locator("span:has-text('Category') + span"),
    genders: page.locator("span:has-text('Gender') + span"),
    types: page.locator("div.dtm-type"),
    flavorTexts: page.locator("div.version-descriptions"),
  };

  const initialize = async (url: string) => {
    await page.goto(url);
    await page.waitForSelector(selectors.loaded);
  };

  const deinitialize = async () => {
    await page.close();
  };

  const getPokemon = async (): Promise<PokemonPageData[]> => {
    const { data: formData, count: formCount } = await getFormLocators();

    if (!await checkDataIntegrity(formCount)) {
      logErrorData();
      throw new Error("data integrity was false");
    }

    const [
      title,
      genderLocator,
      categoryLocator,
      flavorTextLocator,
      typeLocator,
      artworkLocator,
    ] = await Promise.all([
      getTitle(locators.title),
      locators.genders.all(),
      locators.categories.all(),
      locators.flavorTexts.all(),
      locators.types.all(),
      locators.artworks.all(),
    ]);

    const allPokemonData: PokemonPageData[] = [];

    for (let i = 0; i < formData.length; i++) {
      const [
        form,
        maleCount,
        femaleCount,
        flavorText,
        types,
        artworkSrc,
        mainCategoryText,
        rawCategoryText,
      ] = await Promise.all([
        getFormText(formData[i]),
        genderLocator[i].locator(selectors.maleIcon).count(),
        genderLocator[i].locator(selectors.femaleIcon)
          .count(),
        getFlavorText(flavorTextLocator[i]),
        getTypes(typeLocator[i]),
        getArtwork(artworkLocator[i]),
        getCategoryText(categoryLocator[0]),
        getCategoryText(categoryLocator[i]),
      ]);
      const parsedCategoryText = parseCategory(
        rawCategoryText,
        mainCategoryText,
      );

      const pokemonData: PokemonPageData = {
        title,
        form,
        maleCount,
        femaleCount,
        category: parsedCategoryText,
        flavorText,
        types,
        artworkSrc,
      };

      allPokemonData.push(pokemonData);
    }

    return allPokemonData;
  };

  const getArtwork = async (locator: Locator) => {
    const src = await locator.getAttribute("src");
    if (!src) {
      logErrorData();
      throw new Error("artwork src was empty");
    }
    return src;
  };

  const getFormText = async (
    locator: Locator | null,
  ): Promise<string | null> => {
    if (locator === null) return locator;
    const formText = await locator.textContent();
    if (!formText) {
      logErrorData();
      throw new Error("formText was empty");
    }
    return formText;
  };

  const logErrorData = (url?: string) => {
    cli.log.ERROR(`data for error`, { url });
  };

  const getTitle = async (locator: Locator): Promise<string> => {
    const title = await locator.textContent();
    if (!title) {
      logErrorData();
      throw new Error("pokemon title was empty");
    }
    return title;
  };

  const getTypes = async (locator: Locator): Promise<string[]> => {
    const types = await locator.locator("a").allTextContents();
    if (types.length < 1) {
      logErrorData();
      throw new Error("types were empty");
    }
    return types;
  };

  const getFlavorText = async (locator: Locator): Promise<string[]> => {
    const texts = await locator.locator("p").allTextContents();
    if (texts.length < 1) {
      logErrorData();
      throw new Error("flavor text was empty");
    }
    return texts;
  };

  const getCategoryText = async (locator: Locator): Promise<string> => {
    const text = await locator.textContent();
    if (!text) {
      logErrorData();
      throw new Error("pokemon category was empty");
    }
    return text;
  };

  // for gigantamax pokemon we reuse default pokemon category instead of "-"
  // which is on the page
  const parseCategory = (
    category: string,
    dominantCategory: string,
  ): string => {
    if (category === "-") return dominantCategory;
    return category;
  };

  const getFormLocators = async (): Promise<
    { data: Locator[] | null[]; count: number }
  > => {
    const formsCount = await locators.forms.count();
    // pokemon has only default form
    if (formsCount === 0) return { data: [null], count: 1 };

    return { data: await locators.forms.all(), count: formsCount };
  };

  const checkDataIntegrity = async (formCount: number) => {
    return [
      await locators.genders.count(),
      await locators.types.count(),
      await locators.flavorTexts.count(),
      await locators.categories.count(),
      await locators.artworks.count(),
    ].every((el) => el === formCount);
  };

  return {
    page,
    initialize,
    deinitialize,
    getPokemon,
  };
};
