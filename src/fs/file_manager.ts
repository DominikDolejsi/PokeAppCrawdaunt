export const fileManager = (() => {
  const writeImage = async (
    dirPath: string,
    fileName: string,
    data: ArrayBuffer,
  ) => {
    try {
      await Deno.mkdir(dirPath);
    } catch (error) {
      if (!(error instanceof Deno.errors.AlreadyExists)) {
        throw error;
      }
    }
    await Deno.writeFile(`${dirPath}/${fileName}`, new Uint8Array(data), {
      create: true,
    });
  };

  const writePokemonJSON = async (data: string) => {
    await Deno.writeTextFile(`./pokemon.json`, data);
  };

  return { writeImage, writePokemonJSON };
})();
