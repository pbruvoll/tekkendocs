// Markup for satori: it supports a subset of css, needs display flex on every
// element with children, and can not read oklch colors or measure text.
//
// Some apps crop the image to the square in the middle. So the portrait is on
// the left, the command and the first two tile columns are inside the square,
// and only what a reader can do without is to the right of it
import duckableIcon from '~/features/filterChipIcons/duckable-string.svg?inline';
import steppableIcon from '~/features/filterChipIcons/steppable-string.svg?inline';
import { moveTagIconPngDataUrls } from '~/features/moveTagIcons/moveTagIconPngDataUrls';
import { ogImageSize } from './moveOgImage';
import {
  type CardTag,
  type CardTagIconName,
  type MoveOgImageContent,
} from './moveOgImageContent';

export const fontFamily = {
  condensed: 'Barlow Condensed',
  body: 'Exo 2',
} as const;

const tagIconDataUrls: Record<CardTagIconName, string> = {
  ...moveTagIconPngDataUrls,
  duckable: duckableIcon,
  steppable: steppableIcon,
};

const darkThemeHex = {
  background: '#111111',
  tile: '#1f1f1f',
  tag: '#2a2a2a',
  foreground: '#f2f2f2',
  muted: '#c4c4c4',
  primary: '#ffbd29',
  success: '#5fd068',
  successTile: '#17381c',
  destructive: '#ff746f',
  destructiveTile: '#431b19',
};

type FrameColor = { text: string; tile: string };
const neutralFrame: FrameColor = {
  text: darkThemeHex.foreground,
  tile: darkThemeHex.tile,
};
const plusFrame: FrameColor = {
  text: darkThemeHex.success,
  tile: darkThemeHex.successTile,
};
const minusFrame: FrameColor = {
  text: darkThemeHex.destructive,
  tile: darkThemeHex.destructiveTile,
};

// same thresholds as getBlockFrameColorClasses and getHitFrameColorClasses
const blockFrameColor = (value: string): FrameColor => {
  const frames = parseInt(value, 10);
  if (frames > 0) return plusFrame;
  if (frames <= -10) return minusFrame;
  return neutralFrame;
};
const hitFrameColor = (value: string): FrameColor => {
  const frames = parseInt(value, 10);
  if (frames >= 10) return plusFrame;
  if (frames < 0) return minusFrame;
  return neutralFrame;
};

const cardPadding = 30;
const cropSafeLeft = (ogImageSize.width - ogImageSize.height) / 2;
const contentLeft = cropSafeLeft + cardPadding;
const contentWidth = ogImageSize.width - contentLeft - cardPadding;
const cropSafeContentWidth = ogImageSize.height - 2 * cardPadding;

const portrait = { size: 690, faceCenter: 158, top: -6 };

const maxCommandFontSize = 136;
const wrappedCommandFontSize = 68;
const characterNameFontSize = 40;
const moveNameFontSize = 30;
const nameGap = 14;
const bodyEmPerChar = 0.54;

const tagStyle = { height: 44, icon: 32, font: 25, padding: 12, gap: 10 };
const tagIconGap = 8;

const tileGap = 12;
const tileHeight = 150;
const tilePadding = 20;
const maxTileFontSize = 104;
const tileColumns = 3;
const maxHitsInOneColumn = 3;
const tileColumnWidth =
  (contentWidth - (tileColumns - 1) * tileGap) / tileColumns;
const tileWidth = (columns: number) =>
  columns * tileColumnWidth + (columns - 1) * tileGap;

// glyph widths of bold Barlow Condensed, rounded up a little. Capitals are
// twice as wide as dots and commas, so one average per character does not fit
const condensedCharEm = (char: string) => {
  if (/[iIjl1.,:;' ]/.test(char)) return 0.24;
  if (/[frt()]/.test(char)) return 0.33;
  if (/[mwMW]/.test(char)) return 0.7;
  if (/[A-Z+]/.test(char)) return 0.5;
  return 0.46;
};

const condensedTextEm = (text: string) =>
  [...text].reduce((em, char) => em + condensedCharEm(char), 0);

const fontSizeToFit = (text: string, width: number, maxFontSize: number) =>
  Math.min(maxFontSize, Math.floor(width / condensedTextEm(text)));

const splitAtMiddleSpace = (text: string): string[] => {
  const middle = text.length / 2;
  const distanceToMiddle = (index: number) => Math.abs(index - middle);
  const splitIndex = [...text.matchAll(/ /g)]
    .map((match) => match.index)
    .reduce((closest, index) =>
      distanceToMiddle(index) < distanceToMiddle(closest) ? index : closest,
    );
  return [text.slice(0, splitIndex), text.slice(splitIndex + 1)];
};

const getCommandLayout = (command: string) => {
  const fontSize = fontSizeToFit(
    command,
    cropSafeContentWidth,
    maxCommandFontSize,
  );
  if (fontSize >= wrappedCommandFontSize || !command.includes(' ')) {
    return { lines: [command], fontSize };
  }
  const lines = splitAtMiddleSpace(command);
  return {
    lines,
    fontSize: Math.min(
      ...lines.map((line) =>
        fontSizeToFit(line, cropSafeContentWidth, wrappedCommandFontSize),
      ),
    ),
  };
};

const truncate = (text: string, length: number) =>
  text.length > length ? `${text.slice(0, length - 1)}…` : text;

const getMoveNameMaxLength = (characterName: string) => {
  const characterNameWidth =
    condensedTextEm(characterName.toUpperCase()) * characterNameFontSize;
  return Math.floor(
    (contentWidth - characterNameWidth - nameGap) /
      (moveNameFontSize * bodyEmPerChar),
  );
};

const getTagWidth = ({ label, iconName }: CardTag) =>
  2 * tagStyle.padding +
  (iconName ? tagStyle.icon + tagIconGap : 0) +
  label.length * tagStyle.font * bodyEmPerChar;

const getTagsThatFit = (tags: CardTag[]) => {
  let availableWidth = contentWidth;
  return tags.filter((tag) => {
    const width = getTagWidth(tag);
    if (width > availableWidth) return false;
    availableWidth -= width + tagStyle.gap;
    return true;
  });
};

export type CardAvatar = {
  dataUrl: string;
  /** middle of the face, in percent from the left edge */
  faceX: number;
};

type MoveOgImageCardProps = {
  characterName: string;
  content: MoveOgImageContent;
  avatar?: CardAvatar;
  logoDataUrl: string;
};

export const MoveOgImageCard = ({
  characterName,
  content,
  avatar,
  logoDataUrl,
}: MoveOgImageCardProps) => (
  <div
    style={{
      display: 'flex',
      position: 'relative',
      ...ogImageSize,
      background: darkThemeHex.background,
      color: darkThemeHex.foreground,
    }}
  >
    {avatar && <Portrait avatar={avatar} />}
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        position: 'absolute',
        left: contentLeft,
        top: cardPadding,
        width: contentWidth,
        height: ogImageSize.height - 2 * cardPadding,
      }}
    >
      <Command command={content.command} />
      <Names characterName={characterName} moveName={content.name} />
      <Tags tags={getTagsThatFit(content.tags)} />
      <FrameTiles content={content} />
    </div>
    <Logo logoDataUrl={logoDataUrl} />
  </div>
);

const Portrait = ({ avatar }: { avatar: CardAvatar }) => (
  <div
    style={{
      display: 'flex',
      position: 'absolute',
      inset: 0,
      overflow: 'hidden',
    }}
  >
    <img
      alt=""
      src={avatar.dataUrl}
      style={{
        position: 'absolute',
        left: portrait.faceCenter - (portrait.size * avatar.faceX) / 100,
        top: portrait.top,
        width: portrait.size,
        height: portrait.size,
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `linear-gradient(90deg, rgba(17,17,17,0) 17%, ${darkThemeHex.background} 28%)`,
      }}
    />
  </div>
);

const Logo = ({ logoDataUrl }: { logoDataUrl: string }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      position: 'absolute',
      top: 40,
      right: cardPadding,
      fontFamily: fontFamily.condensed,
      fontWeight: 600,
      fontSize: 34,
      color: darkThemeHex.muted,
    }}
  >
    <img alt="" src={logoDataUrl} style={{ width: 40, height: 40 }} />
    tekkendocs.com
  </div>
);

const Command = ({ command }: { command: string }) => {
  const { lines, fontSize } = getCommandLayout(command);
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        fontFamily: fontFamily.condensed,
        fontWeight: 700,
        fontSize,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      {lines.map((line) => (
        <div key={line}>{line}</div>
      ))}
    </div>
  );
};

const Names = ({
  characterName,
  moveName,
}: {
  characterName: string;
  moveName: string;
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: nameGap,
      height: 40,
      marginTop: 6,
      whiteSpace: 'nowrap',
    }}
  >
    <div
      style={{
        fontFamily: fontFamily.condensed,
        fontWeight: 700,
        fontSize: characterNameFontSize,
        color: darkThemeHex.primary,
        textTransform: 'uppercase',
      }}
    >
      {characterName}
    </div>
    <div
      style={{
        fontFamily: fontFamily.body,
        fontSize: moveNameFontSize,
        color: darkThemeHex.muted,
      }}
    >
      {truncate(moveName, getMoveNameMaxLength(characterName))}
    </div>
  </div>
);

const Tags = ({ tags }: { tags: CardTag[] }) => (
  <div style={{ display: 'flex', gap: tagStyle.gap, marginTop: 12 }}>
    {tags.map(({ label, iconName }) => (
      <div
        key={label}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: tagIconGap,
          height: tagStyle.height,
          padding: `0 ${tagStyle.padding}px`,
          background: darkThemeHex.tag,
          borderRadius: 10,
          fontFamily: fontFamily.body,
          fontSize: tagStyle.font,
          whiteSpace: 'nowrap',
        }}
      >
        {iconName && (
          <img
            alt=""
            src={tagIconDataUrls[iconName]}
            style={{ width: tagStyle.icon, height: tagStyle.icon }}
          />
        )}
        {label}
      </div>
    ))}
  </div>
);

const FrameTiles = ({ content }: { content: MoveOgImageContent }) => {
  const { startup, hitLevel, damage, block, hit, counterHit } = content;
  const hitLevelColumns =
    hitLevel.split(' ').length > maxHitsInOneColumn ? 2 : 1;
  const damageTile = damage.value && (
    <FrameTile label={damage.label} value={damage.value} />
  );
  const isTopRowFull = hitLevelColumns === 2;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: tileGap,
        marginTop: 'auto',
      }}
    >
      <div style={{ display: 'flex', gap: tileGap }}>
        <FrameTile label="Startup" value={startup} />
        <FrameTile
          label="Hit level"
          value={hitLevel}
          columns={hitLevelColumns}
        />
        {!isTopRowFull && damageTile}
      </div>
      <div style={{ display: 'flex', gap: tileGap }}>
        <FrameTile label="Block" value={block} color={blockFrameColor(block)} />
        <FrameTile label="Hit" value={hit} color={hitFrameColor(hit)} />
        {counterHit && (
          <FrameTile
            label="Counter hit"
            value={counterHit}
            color={hitFrameColor(counterHit)}
          />
        )}
        {isTopRowFull && !counterHit && damageTile}
      </div>
    </div>
  );
};

const FrameTile = ({
  label,
  value,
  color = neutralFrame,
  columns = 1,
}: {
  label: string;
  value: string;
  color?: FrameColor;
  columns?: number;
}) => {
  const width = tileWidth(columns);
  const text = value || '—';
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
        width,
        height: tileHeight,
        padding: `12px ${tilePadding}px 10px`,
        background: color.tile,
        borderRadius: 16,
      }}
    >
      <div
        style={{
          fontFamily: fontFamily.body,
          fontSize: 27,
          lineHeight: 1,
          color: darkThemeHex.muted,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: fontFamily.condensed,
          fontWeight: 700,
          fontSize: fontSizeToFit(
            text,
            width - 2 * tilePadding,
            maxTileFontSize,
          ),
          lineHeight: 0.95,
          color: color.text,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </div>
  );
};
