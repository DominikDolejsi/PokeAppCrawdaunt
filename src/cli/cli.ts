import { appSettings } from "../settings.ts";

export const cli = (() => {
  // // get arguments with which it was called
  // // based on arguments call either crawl or upload
  // //
  // if (help) {
  //   console.log(`\nAvailable flags
  // -w for hiding browser window
  // -n for deleting already existing images and pokemon.json
  // --end {number} for ending on specific pokemon (using national index)
  // --mode {crawl, upload} for changng behavior\n
  // `);
  //   return;w
  // }
  const settings = appSettings.get();
  const infoLog = (text: string) => {
    console.log(
      `%cINFO: %c${text}`,
      "color: cornflowerblue",
      "color: antiquewhite",
    );
  };

  const warnLog = (text: string) => {
    console.log(`%cWARN: %c${text}`, "color: gold", "color: antiquewhite");
  };
  const debugLog = (text: string) => {
    if (!settings.debug) return;
    console.log(
      `%cDEBUG: %c${text}`,
      "color: mediumspringgreen",
      "color: antiquewhite",
    );
  };
  const errorLog = (
    text: string,
    data?: Record<string, string | number | undefined>,
  ) => {
    console.log(`%cERROR: %c${text}`, "color: crimson", "color: antiquewhite");
    if (data) {
      console.dir(data);
    }
  };

  const log = {
    INFO: infoLog,
    DEBUG: debugLog,
    WARN: warnLog,
    ERROR: errorLog,
  };

  return { log };
})();
