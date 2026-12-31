// Makes the smaller copies of the pictures while the site is built.
import type { APIContext } from 'astro';
import sharp from 'sharp';
import { allPictures, original } from '../../../pictures';

export const getStaticPaths = allPictures;

export async function GET({ props }: APIContext) {
  const image = await sharp(original(props.path))
    .resize({ width: props.width, withoutEnlargement: true })
    .flatten({ background: '#fff' })
    .jpeg({ quality: 80, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
}
