// Markup for satori: it supports a subset of css, needs display flex on every
// element with children, and can not read oklch colors or measure text
import { type ReactNode } from 'react';
import { moveTagIconPngDataUrls } from '~/features/moveTagIcons/moveTagIconPngDataUrls';
import { ogImageSize } from './moveOgImage';
import { type MoveOgImageContent } from './moveOgImageContent';

export const fontFamily = {
  condensed: 'Barlow Condensed',
  body: 'Exo 2',
} as const;

const darkThemeHex = {
  background: '#111111',
  tile: '#191919',
  foreground: '#eeeeee',
  muted: '#a1a1a1',
  primary: '#ffbd29',
  success: '#54bf5c',
  successTile: '#16301a',
  destructive: '#ff6a65',
  destructiveTile: '#3a1816',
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

const cropSafeSquareSize = ogImageSize.height;
const sideBandWidth = (ogImageSize.width - cropSafeSquareSize) / 2;
const cardPadding = 36;
const cropSafeContentWidth = cropSafeSquareSize - 2 * cardPadding;

const maxCommandFontSize = 150;
const minInlineCommandFontSize = 96;
const wrappedCommandFontSize = 76;
const characterNameFontSize = { inline: 40, below: 30 };
const moveNameFontSize = 30;
const headerGap = 20;
const moveNameRowGap = 12;
const condensedUppercaseEmPerChar = 0.45;
const condensedDescentEm = 0.08;
const bodyEmPerChar = 0.52;

const tagIcon = { size: 44, gap: 8 };

const avatarImage = {
  size: 600,
  offsetLeft: -160,
  offsetTop: 30,
  opacity: 0.6,
};

// glyph widths of bold Barlow Condensed, rounded up a little. Capitals are
// twice as wide as dots and commas, so one average per character does not fit
const condensedCharEm = (char: string) => {
  if (/[iIjl1.,:;' ]/.test(char)) return 0.23;
  if (/[frt()]/.test(char)) return 0.32;
  if (/[mwMW]/.test(char)) return 0.67;
  if (/[A-Z+]/.test(char)) return 0.49;
  return 0.45;
};

const fontSizeToFit = (text: string, width: number) =>
  Math.floor(
    width / [...text].reduce((em, char) => em + condensedCharEm(char), 0),
  );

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

type CharacterNamePlacement = 'inline' | 'below';

const getHeaderLayout = (
  command: string,
  characterName: string,
): {
  placement: CharacterNamePlacement;
  commandLines: string[];
  commandFontSize: number;
} => {
  const commandFontSizeFor = (width: number) =>
    Math.min(maxCommandFontSize, fontSizeToFit(command, width));
  const inlineNameWidth =
    characterName.length *
      characterNameFontSize.inline *
      condensedUppercaseEmPerChar +
    headerGap;

  const inlineFontSize = commandFontSizeFor(
    cropSafeContentWidth - inlineNameWidth,
  );
  if (inlineFontSize >= minInlineCommandFontSize) {
    return {
      placement: 'inline',
      commandLines: [command],
      commandFontSize: inlineFontSize,
    };
  }
  const singleLineFontSize = commandFontSizeFor(cropSafeContentWidth);
  const canWrap = command.includes(' ');
  if (canWrap && singleLineFontSize < wrappedCommandFontSize) {
    const commandLines = splitAtMiddleSpace(command);
    const longestLine = commandLines.reduce((a, b) =>
      a.length >= b.length ? a : b,
    );
    return {
      placement: 'below',
      commandLines,
      commandFontSize: Math.min(
        wrappedCommandFontSize,
        fontSizeToFit(longestLine, cropSafeContentWidth),
      ),
    };
  }
  return {
    placement: 'below',
    commandLines: [command],
    commandFontSize: singleLineFontSize,
  };
};

const truncate = (text: string, length: number) =>
  text.length > length ? `${text.slice(0, length - 1)}…` : text;

const getMoveNameMaxLength = (
  placement: CharacterNamePlacement,
  characterName: string,
  tagIconCount: number,
) => {
  const characterNameWidth =
    placement === 'below'
      ? characterName.length *
          characterNameFontSize.below *
          condensedUppercaseEmPerChar +
        moveNameRowGap
      : 0;
  const tagIconsWidth = tagIconCount * (tagIcon.size + tagIcon.gap);
  const moveNameWidth =
    cropSafeContentWidth - characterNameWidth - tagIconsWidth;
  return Math.floor(moveNameWidth / (moveNameFontSize * bodyEmPerChar));
};

type MoveOgImageCardProps = {
  characterName: string;
  content: MoveOgImageContent;
  avatarDataUrl?: string;
  logoDataUrl: string;
};

export const MoveOgImageCard = ({
  characterName,
  content,
  avatarDataUrl,
  logoDataUrl,
}: MoveOgImageCardProps) => (
  <div
    style={{
      display: 'flex',
      ...ogImageSize,
      background: darkThemeHex.background,
      color: darkThemeHex.foreground,
    }}
  >
    <AvatarBand avatarDataUrl={avatarDataUrl} />
    <CropSafeSquare characterName={characterName} content={content} />
    <TagsAndLogoBand tags={content.tags} logoDataUrl={logoDataUrl} />
  </div>
);

const AvatarBand = ({ avatarDataUrl }: { avatarDataUrl?: string }) => (
  <div
    style={{
      display: 'flex',
      position: 'relative',
      width: sideBandWidth,
      height: ogImageSize.height,
      overflow: 'hidden',
    }}
  >
    {avatarDataUrl && (
      <img
        alt=""
        src={avatarDataUrl}
        style={{
          position: 'absolute',
          left: avatarImage.offsetLeft,
          top: avatarImage.offsetTop,
          width: avatarImage.size,
          height: avatarImage.size,
          opacity: avatarImage.opacity,
        }}
      />
    )}
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `linear-gradient(90deg, transparent 40%, ${darkThemeHex.background})`,
      }}
    />
  </div>
);

const CropSafeSquare = ({
  characterName,
  content,
}: {
  characterName: string;
  content: MoveOgImageContent;
}) => {
  const { command, name, startup, block, hit, counterHit, tags } = content;
  const tagIconNames = [
    ...new Set(tags.flatMap(({ iconName }) => (iconName ? [iconName] : []))),
  ];
  const { placement, commandLines, commandFontSize } = getHeaderLayout(
    command,
    characterName,
  );
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        width: cropSafeSquareSize,
        height: ogImageSize.height,
        padding: cardPadding,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: headerGap,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            fontFamily: fontFamily.condensed,
            fontWeight: 700,
            fontSize: commandFontSize,
            lineHeight: 1,
            whiteSpace: 'nowrap',
          }}
        >
          {commandLines.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
        {placement === 'inline' && (
          <CharacterName
            fontSize={characterNameFontSize.inline}
            liftBy={commandFontSize * condensedDescentEm}
          >
            {characterName}
          </CharacterName>
        )}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: moveNameRowGap,
          height: tagIcon.size,
        }}
      >
        {placement === 'below' && (
          <CharacterName fontSize={characterNameFontSize.below}>
            {characterName}
          </CharacterName>
        )}
        <div
          style={{
            fontFamily: fontFamily.body,
            fontSize: moveNameFontSize,
            color: darkThemeHex.muted,
          }}
        >
          {truncate(
            name,
            getMoveNameMaxLength(placement, characterName, tagIconNames.length),
          )}
        </div>
        <div style={{ display: 'flex', gap: tagIcon.gap, marginLeft: 'auto' }}>
          {tagIconNames.map((iconName) => (
            <img
              key={iconName}
              alt=""
              src={moveTagIconPngDataUrls[iconName]}
              style={{ width: tagIcon.size, height: tagIcon.size }}
            />
          ))}
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          marginTop: 'auto',
        }}
      >
        <FrameRow label="Startup" value={startup} color={neutralFrame} />
        <FrameRow label="Block" value={block} color={blockFrameColor(block)} />
        <FrameRow
          label={counterHit ? `Hit · CH ${counterHit}` : 'Hit'}
          value={hit}
          color={hitFrameColor(hit)}
        />
      </div>
    </div>
  );
};

const CharacterName = ({
  fontSize,
  liftBy = 0,
  children,
}: {
  fontSize: number;
  liftBy?: number;
  children: ReactNode;
}) => (
  <div
    style={{
      fontFamily: fontFamily.condensed,
      fontWeight: 700,
      fontSize,
      color: darkThemeHex.primary,
      letterSpacing: 2,
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
      marginBottom: liftBy,
    }}
  >
    {children}
  </div>
);

const FrameRow = ({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: FrameColor;
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: 112,
      padding: '0 28px',
      background: color.tile,
      borderRadius: 16,
    }}
  >
    <div
      style={{
        fontFamily: fontFamily.body,
        fontSize: 32,
        color: darkThemeHex.muted,
      }}
    >
      {label}
    </div>
    <div
      style={{
        fontFamily: fontFamily.condensed,
        fontWeight: 700,
        fontSize: 96,
        lineHeight: 1,
        color: color.text,
      }}
    >
      {value || '—'}
    </div>
  </div>
);

const TagsAndLogoBand = ({
  tags,
  logoDataUrl,
}: {
  tags: MoveOgImageContent['tags'];
  logoDataUrl: string;
}) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      boxSizing: 'border-box',
      width: sideBandWidth,
      height: ogImageSize.height,
      padding: cardPadding,
    }}
  >
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 10,
      }}
    >
      {tags.map(({ label }) => (
        <div
          key={label}
          style={{
            fontFamily: fontFamily.body,
            fontSize: 22,
            border: `1px solid ${darkThemeHex.primary}`,
            borderRadius: 999,
            padding: '4px 16px',
          }}
        >
          {label}
        </div>
      ))}
    </div>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        fontFamily: fontFamily.condensed,
        fontWeight: 600,
        fontSize: 30,
        color: darkThemeHex.muted,
      }}
    >
      <img alt="" src={logoDataUrl} style={{ width: 36, height: 36 }} />
      tekkendocs.com
    </div>
  </div>
);
