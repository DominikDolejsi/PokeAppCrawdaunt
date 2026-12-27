import { MagickFormat } from "@imagemagick/magick-wasm";
import { downloadImage } from "./api/imageDownloader.ts";
import { assetRepoManager } from "./assetRepoManager.ts";
import { NormalizedImageData } from "./crawler/normalizePokemonData.ts";
import { imageProcessor } from "./imageProcessor.ts";
import { fileManager } from "./fs/file_manager.ts";
import { cli } from "./cli/cli.ts";

export const imageAssetPipeline = async (imageData: NormalizedImageData[]) => {
  await assetRepoManager.prepareRepo();
  let downloadedCounter = 0;
  let savedCounter = 0;
  let processedCounter = 0;
  cli.log.INFO("Started image pipeline");

  await Promise.all(imageData.map(async (data) => {
    const imageBuffer = await downloadImage(data.artworkSrc);
    downloadedCounter += 1;
    if (downloadedCounter % 10 === 0) {
      cli.log.INFO(`Downloaded ${downloadedCounter} images`);
    }
    const imageArrays = prepareImageArrays(imageBuffer);
    processedCounter += 1;
    if (processedCounter % 10 === 0) {
      cli.log.INFO(`processedCounter ${processedCounter} images`);
    }
    await saveImages(imageArrays, data.artwork);
    savedCounter += 1;
    if (savedCounter % 10 === 0) {
      cli.log.INFO(`savedCounter ${savedCounter} images`);
    }
  }));
  cli.log.INFO("Image pipeline finished");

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
