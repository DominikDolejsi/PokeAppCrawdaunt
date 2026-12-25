import { MagickFormat } from "@imagemagick/magick-wasm";
import { downloadImage } from "./api/imageDownloader.ts";
import { assetRepoManager } from "./assetRepoManager.ts";
import { NormalizedImageData } from "./crawler/normalizePokemonData.ts";
import { imageProcessor } from "./imageProcessor.ts";
import { fileManager } from "./fs/file_manager.ts";

export const imageAssetPipeline = async (imageData: NormalizedImageData[]) => {
  await assetRepoManager.prepareRepo();
  await Promise.all(imageData.map(async (data) => {
    const imageBuffer = await downloadImage(data.artworkSrc);
    const imageArrays = prepareImageArrays(imageBuffer);

    await saveImages(imageArrays, data.artwork);
  }));

  await assetRepoManager.updateAssets();
};

const saveImages = async (imageArray: ImageArrays, fileName: string) => {
  for (const imageType in imageArray) {
    const typedImageType: keyof ImageArrays = imageType as keyof ImageArrays;
    const imageBytes = imageArray[typedImageType];
    const format = imageType.split("T")[0];
    const directoryPath = imageType.includes("Thumbnail")
      ? `thumbnail/${format}`
      : `artwork/${format}`;

    await fileManager.writeImage(
      imageBytes,
      `./assets/${directoryPath}`,
      fileName,
      format,
    );
  }
};

const prepareImageArrays = (imageBuffer: ArrayBuffer): ImageArrays => {
  const imagePng = new Uint8Array(imageBuffer);
  const imageThumbnailPng = imageProcessor.processImage(imagePng, {
    resize: "128x128",
  });
  const imageAvif = imageProcessor.processImage(imagePng, {
    format: MagickFormat.Avif,
  });
  const imageThumbnailAvif = imageProcessor.processImage(imagePng, {
    format: MagickFormat.Avif,
    resize: "128x128",
  });

  return {
    png: imagePng,
    pngThumbnail: imageThumbnailPng,
    avif: imageAvif,
    avifThumbnail: imageThumbnailAvif,
  };
};

type ImageArrays = {
  png: Uint8Array<ArrayBuffer>;
  pngThumbnail: Uint8Array<ArrayBuffer>;
  avif: Uint8Array<ArrayBuffer>;
  avifThumbnail: Uint8Array<ArrayBuffer>;
};
