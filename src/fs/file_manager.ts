export const fileManager = (() => {
  const writeImage = async (
    data: Uint8Array<ArrayBuffer>,
    dirPath: string,
    fileName: string,
    format: string,
  ) => {
    try {
      await Deno.mkdir(dirPath, { recursive: true });
    } catch (error) {
      if (!(error instanceof Deno.errors.AlreadyExists)) {
        throw error;
      }
    }
    await Deno.writeFile(`${dirPath}/${fileName}.${format}`, data, {
      create: true,
    });
  };

  const writePokemonJSON = async (data: string) => {
    await Deno.writeTextFile(`./pokemon.json`, data);
  };

  return { writeImage, writePokemonJSON };
})();
