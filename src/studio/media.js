import { mediaLimit } from '../../shared/site-model.js';
import { builtInImages } from '../../shared/urls.js';

const extensions = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/zip': 'zip', 'application/pdf': 'pdf'};

export function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

export const makeImage = (src = builtInImages[0]) => ({
  src, alt: {}, ratio: '16:9', fit: 'contain', focus: 'center'
});

function readData(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function openImage(file) {
  if (typeof createImageBitmap === 'function') {
    try { return await createImageBitmap(file); } catch { /* Try the image element's decoder. */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('invalidMedia'));
      image.src = url;
    });
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function resizedImage(file, maxSize = 1800, format = 'image/webp') {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 25 * 1024 * 1024) throw new Error('invalidMedia');
  const image = await openImage(file);
  try {
    const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    const makeBlob = (type, quality) => new Promise(resolve => canvas.toBlob(resolve, type, quality));
    const first = await makeBlob(format, .85);
    if (first?.size <= mediaLimit) return first;
    const fallback = file.type === 'image/jpeg' && first?.type !== format ? 'image/jpeg' : format;
    return await makeBlob(fallback, .66);
  } finally {
    image.close?.();
  }
}

async function zipFile(file) {
  if (!file.name.toLowerCase().endsWith('.zip') || file.size > mediaLimit) throw new Error('invalidMedia');
  const header = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  if (header[0] !== 80 || header[1] !== 75 ||
      ![[3,4], [5,6], [7,8]].some(([a, b]) => header[2] === a && header[3] === b)) {
    throw new Error('invalidMedia');
  }
  return new Blob([file], {type: 'application/zip'});
}

async function pdfFile(file) {
  if (!file.name.toLowerCase().endsWith('.pdf') || file.size > mediaLimit ||
      await file.slice(0, 5).text() !== '%PDF-') throw new Error('invalidMedia');
  return new Blob([file], {type: 'application/pdf'});
}

const fileReaders = {zip:zipFile, pdf:pdfFile, image:resizedImage, icon:file => resizedImage(file, 128, 'image/png')};

export async function prepareFile(file, kind) {
  const blob = await fileReaders[kind](file);
  const suffix = extensions[blob?.type];
  if (!blob || !suffix || blob.size > mediaLimit) throw new Error('invalidMedia');
  return {
    path: '/uploads/' + newId() + '.' + suffix,
    data: await readData(blob),
    type: blob.type,
    name: file.name
  };
}
