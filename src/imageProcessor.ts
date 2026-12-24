import {
  ImageMagick,
  initializeImageMagickx64,
  MagickFormat,
  MagickGeometry,
} from "@imagemagick/magick-wasm";

export const imageProcessor = await (async () => {
  const url = new URL(import.meta.resolve(
    "@imagemagick/magick-wasm/x64/magick.wasm",
  ));
  const file = await Deno.readFile(url);
  await initializeImageMagickx64(file);

  const processImage = (
    imageBytes: Uint8Array<ArrayBuffer>,
    { resize, format }: processImageOptions,
  ) => {
    return ImageMagick.read(imageBytes, (img) => {
      if (resize) {
        const geo = new MagickGeometry(resize);
        img.resize(geo);
      }

      return img.write(
        format ? format : img.format,
        (data) => new Uint8Array(data),
      );
    });
  };

  return { processImage };
})();

type processImageOptions = {
  resize?: string;
  format?: MagickFormat;
};
