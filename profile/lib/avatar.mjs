import sharp from 'sharp';

// Reads a photo and reduces it to an NxN luminance grid (0..levels), already
// downsampled/averaged by sharp's resize, ready to be painted as a mosaic of
// squares. 0 = background (fully bright, left empty); `levels` = darkest ink.
export async function buildAvatarGrid(imagePath, { size = 40, levels = 7 } = {}) {
  const { data } = await sharp(imagePath)
    .resize(size, size, { fit: 'cover', kernel: 'lanczos3' })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const grid = [];
  for (let row = 0; row < size; row++) {
    const line = [];
    for (let col = 0; col < size; col++) {
      const lum = data[row * size + col]; // 0..255
      const t = 1 - lum / 255; // darker pixel -> more "ink"
      const level = Math.round(t * levels);
      line.push(level);
    }
    grid.push(line);
  }
  return grid;
}

// Crops the photo to a square (no color/content edits) and returns it as a
// data: URI, ready to embed directly inside an SVG with no external file.
export async function buildAvatarImageDataUri(imagePath, { size = 600 } = {}) {
  const buffer = await sharp(imagePath)
    .resize(size, size, { fit: 'cover' })
    .jpeg({ quality: 92 })
    .toBuffer();
  return `data:image/jpeg;base64,${buffer.toString('base64')}`;
}
