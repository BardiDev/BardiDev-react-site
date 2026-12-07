import { mediaLimit } from '../../shared/site-model.js';
import { builtInImages } from '../../shared/urls.js';

const extensions = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/zip': 'zip', 'application/pdf': 'pdf'};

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

async function resizedImage(file) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 25 * 1024 * 1024) throw new Error('invalidMedia');
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1800 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    const makeBlob = quality => new Promise(resolve => canvas.toBlob(resolve, 'image/webp', quality));
    const first = await makeBlob(.85);
    return first?.size <= mediaLimit ? first : await makeBlob(.66);
  } finally {
    image.close();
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

const fileReaders = {zip:zipFile, pdf:pdfFile, image:resizedImage};

export async function prepareFile(file, kind) {
  const blob = await fileReaders[kind](file);
  const suffix = extensions[blob?.type];
  if (!blob || !suffix || blob.size > mediaLimit) throw new Error('invalidMedia');
  return {
    path: '/uploads/' + crypto.randomUUID() + '.' + suffix,
    data: await readData(blob),
    type: blob.type,
    name: file.name
  };
}
