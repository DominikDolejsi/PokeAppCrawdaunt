export const downloadImage = async (src: string): Promise<ArrayBuffer> => {
  const response = await fetch(src);

  if (!response.ok) {
    throw new Error(`Image download failed: ${response.status}`);
  }

  return await response.arrayBuffer();
};
