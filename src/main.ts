import { assetRepoManager } from "./assetRepoManager.ts";
import { cli } from "./cli/cli.ts";
import { createCrawler } from "./crawler/crawler.ts";
import { appSettings } from "./settings.ts";

const main = async () => {
  performance.mark("app-start");
  console.log(appSettings.get());
  cli.log.INFO("App initialized.");

  // cli.log.INFO("This is info text");
  // cli.log.DEBUG("This is debug text");
  // cli.log.WARN("This is warn text");
  // cli.log.ERROR("This is error text");
  await assetRepoManager.prepareRepo();
  const crawler = await createCrawler();
  await crawler.crawl();
  await assetRepoManager.updateAssets();

  performance.mark("app-end");
  console.log(
    `App completion time: ${
      performance.measure("app", "app-start", "app-end").duration.toFixed(1)
    } ms`,
  );
  return 0;
};

await main();
