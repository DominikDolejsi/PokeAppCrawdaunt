import { setupBrowser } from "../browser/browser.ts";
import { cli } from "../cli/cli.ts";
import { appSettings } from "../settings.ts";
import { createCrawlOrchestrator } from "./crawl_orchestrator.ts";

export const createCrawler = () => {
  const { gui } = appSettings.get();
  // const worker = new Worker(new URL("./worker.ts", import.meta.url).href, {
  //   type: "module",
  // });
  // const workerTwo = new Worker(new URL("./worker.ts", import.meta.url).href, {
  //   type: "module",
  // });
  //
  //
  // First open the browser a setup orechastrator window
  // which will go through database page and collect all the links
  // On every collection it will create worker
  // that worker will in the meantime gather all the data
  // there should be data written into pokemon.json
  // only shown at the end but actually made during the process
  // this crawler is gathering data and writing data
  // it can also start from specific moment or recover after timeout etc....
  // I will need logger in the future
  // every process should be isolated for future interactivity or logging

  const crawl = async () => {
    cli.log.INFO("Starting crawling process.");

    const { context, closeBrowser } = await setupBrowser(!gui);
    //     const testLinks = [
    //       "https://www.pokemon.com/us/pokedex/pikachu",
    //       "https://www.pokemon.com/us/pokedex/raichu",
    //       "https://www.pokemon.com/us/pokedex/venusaur",
    //       "https://www.pokemon.com/us/pokedex/rattata",
    //       "https://www.pokemon.com/us/pokedex/magnemite",
    //     ];
    //
    //     for (const link of testLinks) {
    //       const page = createPokemonPage(await context.newPage(), link);
    //
    //       await page.initialize();
    //       const data = await page.getPokemon();
    //       console.log("data: ", data);
    //       await page.deinitialize();
    //     }

    // const ourPage = await context.newPage();
    // const cdpSession = await context.newCDPSession(ourPage);
    // await cdpSession.send(
    //   "Network.emulateNetworkConditions",
    //   NETWORK_PRESETS.Regular4G,
    // );

    // const pokemonPage = createPokemonPage(
    //   ourPage,
    //   "https://www.pokemon.com/us/pokedex/butterfree",
    // );
    // await pokemonPage.initialize();
    // const pokemon = await pokemonPage.getPokemon();
    // console.log(pokemon);
    // await pokemonPage.getNameAndIndex();
    // await pokemonPage.getGender();
    // await pokemonPage.getFlavorText();
    const mainPage = await createCrawlOrchestrator(context);
    await mainPage.start();
    await closeBrowser();
  };

  // Open a browser window
  // await pageOne.goto("https://www.pokemon.com/us/pokedex/bulbasaur");
  // await pageOne.getByRole("button").filter({ hasText: "Accept All" }).click();
  // const nexLink = await pageOne.locator("a.next");
  // const nexHref = await nexLink.getAttribute("href");
  // await pageTwo.goto(`https://www.pokemon.com/us/pokedex/${nexHref}`);

  // New way of crawling
  // One orchestrator that is on the pokedex page
  // hes getting links into an array
  // continuously using advanced search to paginate between links
  // ---------------------------------------
  // he has few servant (cooperators) pages that he stuffs links to
  // and gets return succesfull/failed value
  // every page then gathers the data and

  //   if (cleanFiles) await deleteFiles();
  //
  //   const startingName = await recoverFromInterruptCrawl();
  //
  //   const { page, wait, close } = await setupBrowser(windowless);
  //
  //   await page.goto(`https://www.pokemon.com/us/pokedex/${startingName}`);
  //   await wait();
  //   await page.click("text=Accept All");
  //
  //   const {
  //     artworkLocator,
  //     categoryLocator,
  //     evolutionLocator,
  //     femaleLocator,
  //     formClickLocator,
  //     formLocator,
  //     genderlessLocator,
  //     indexLocator,
  //     maleLocator,
  //     nameLocator,
  //     nextIndexLocator,
  //     nextPokemonLocator,
  //     typeLocator,
  //     versionXButton,
  //     versionXLocator,
  //     versionYButton,
  //     versionYLocator,
  //   } = getLocators(page);
  //
  //   let nextIndex = await getNextIndex(nextIndexLocator);
  //   0;
  //   let resourceCounter = 0;
  //
  //   do {
  //     await wait(2000);
  //
  //     const formListItems = await formLocator.all();
  //
  //     const formAmount = formListItems.length ? formListItems.length : 1;
  //
  //     for (let form = 0; form < formAmount; form++) {
  //       if (formAmount !== 1) {
  //         await formClickLocator.click();
  //
  //         await wait(200);
  //         await formListItems[form].click();
  //         await wait(200);
  //       }
  //
  //       const name = await getName(nameLocator);
  //       const index = await getIndex(indexLocator);
  //       const gender = await getGender(
  //         genderlessLocator,
  //         maleLocator,
  //         femaleLocator,
  //       );
  //       const category = await getCategory(categoryLocator);
  //       const versions = await getVersions(
  //         wait,
  //         versionYButton,
  //         versionYLocator,
  //         versionXButton,
  //         versionXLocator,
  //       );
  //       const types = await getTypes(typeLocator);
  //       const formName = await getForm(name, formClickLocator);
  //       const evolutions = await getEvolutions(evolutionLocator);
  //       const nextEvolution = await transformEvolutions(evolutions, index);
  //       const artworkSource = await getArtwork(artworkLocator);
  //       const artwork = await downloadArtwork(
  //         artworkSource,
  //         index,
  //         name,
  //         formName,
  //       );
  //       const generation = getGeneration(index, formName);
  //
  //       const pokemon: Pokemon = {
  //         index,
  //         name,
  //         category,
  //         gender,
  //         generation,
  //         type: types,
  //         flavor_text: versions,
  //         next_evolution: nextEvolution,
  //         form: formName,
  //         artwork,
  //         home_sprite: null,
  //         home_sprite_female: null,
  //         home_sprite_female_shiny: null,
  //         home_sprite_shiny: null,
  //       };
  //
  //       savePokemonData(pokemon);
  //       resourceCounter += 1;
  //     }
  //
  //     nextIndex = await getNextIndex(nextIndexLocator);
  //     await nextPokemonLocator.click();
  //     if (resourceCounter % 20 === 0) {
  //       console.log(`Total amount of saved pokemon: ${resourceCounter}`);
  //     }
  //   } while (nextIndex !== endIndex + 1);
  //
  //   console.log("Crawling ended successfully");
  //
  //   await close();
  //
  return { crawl };
};
