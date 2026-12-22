import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori, { type SatoriOptions } from 'satori';
import { getBrandAvatarFaceX } from './brandAvatarFaceX';
import {
  type CardAvatar,
  fontFamily,
  MoveOgImageCard,
} from './MoveOgImageCard';
import { ogImageSize } from './moveOgImage';
import { type MoveOgImageContent } from './moveOgImageContent';

const require = createRequire(import.meta.url);

// satori reads woff and ttf, not woff2
const readFont = (pkg: string, file: string) =>
  readFileSync(require.resolve(`@fontsource/${pkg}/files/${file}`));

const publicFile = (...segments: string[]) =>
  join(process.cwd(), 'public', ...segments);

const toPngDataUrl = (path: string) =>
  `data:image/png;base64,${readFileSync(path).toString('base64')}`;

type StaticAssets = { fonts: SatoriOptions['fonts']; logoDataUrl: string };
let staticAssets: StaticAssets | undefined;
const getStaticAssets = (): StaticAssets => {
  staticAssets ??= {
    fonts: [
      {
        name: fontFamily.condensed,
        data: readFont(
          'barlow-condensed',
          'barlow-condensed-latin-700-normal.woff',
        ),
        weight: 700,
      },
      {
        name: fontFamily.condensed,
        data: readFont(
          'barlow-condensed',
          'barlow-condensed-latin-600-normal.woff',
        ),
        weight: 600,
      },
      {
        name: fontFamily.body,
        data: readFont('exo-2', 'exo-2-latin-400-normal.woff'),
        weight: 400,
      },
    ],
    logoDataUrl: toPngDataUrl(publicFile('logo-128.png')),
  };
  return staticAssets;
};

const isPlainCharacterId = (characterId: string) =>
  /^[a-z0-9-]+$/.test(characterId);

const readAvatar = (characterId: string): CardAvatar | undefined => {
  if (!isPlainCharacterId(characterId)) {
    return undefined;
  }
  const avatarPath = publicFile(
    't8',
    'avatars',
    `${characterId}-brand-512.png`,
  );
  return existsSync(avatarPath)
    ? {
        dataUrl: toPngDataUrl(avatarPath),
        faceX: getBrandAvatarFaceX(characterId),
      }
    : undefined;
};

export const renderMoveOgImage = async ({
  characterId,
  characterName,
  content,
}: {
  characterId: string;
  characterName: string;
  content: MoveOgImageContent;
}): Promise<Buffer> => {
  const { fonts, logoDataUrl } = getStaticAssets();
  const svg = await satori(
    <MoveOgImageCard
      characterName={characterName}
      content={content}
      avatar={readAvatar(characterId)}
      logoDataUrl={logoDataUrl}
    />,
    { ...ogImageSize, fonts },
  );
  return new Resvg(svg).render().asPng();
};
