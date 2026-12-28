import { Link, type MetaFunction, useMatches } from 'react-router';
import { ContentContainer } from '~/components/ContentContainer';
import { MoveVideo } from '~/components/MoveVideo';
import { SimpleMovesTable } from '~/components/SimpleMovesTable';
import { Heading } from '~/components/ui/heading';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '~/components/ui/table';
import { HeartButton } from '~/features/favorites/HeartButton';
import { useIsFavorite } from '~/features/favorites/useFavorites';
import {
  getMoveOgImage,
  hasGeneratedOgImage,
} from '~/features/moveOgImage/moveOgImage';
import { ShareMoveButton } from '~/features/shareMove/ShareMoveButton';
import { cdnUrl, charVideoInfoT8 } from '~/services/staticDataService';
import { type Move } from '~/types/Move';
import { type RouteHandle } from '~/types/RouteHandle';
import { getCharacterFrameDataMoves } from '~/utils/characterPageUtils';
import { getRelatedMoves } from '~/utils/frameDataUtils';
import { formatRecovery, simplifyFrameValue } from '~/utils/frameDataViewUtils';
import { getCacheControlHeaders } from '~/utils/headerUtils';
import { commandToUrlSegment } from '~/utils/moveUtils';
import { generateMetaTags } from '~/utils/seoUtils';
import { staticListKey } from '~/utils/staticListKey';
import { type Route } from './+types/_mainLayout.t8_.$character.$move';

export const headers = () => getCacheControlHeaders({ seconds: 60 * 5 });

export const meta: MetaFunction = ({ params, matches }) => {
  const character = params.character;
  const command = params.move;

  if (!character || !command) {
    return [
      {
        title: 'TekkenDocs - Uknown character',
      },
      {
        name: 'description',
        content: `There is no character with the ID of ${params.character}.`,
      },
    ];
  }
  const characterId = character?.toLocaleLowerCase();
  const characterTitle = character[0].toUpperCase() + character.substring(1);

  const moves = getCharacterFrameDataMoves(matches);

  const move: Move | undefined = moves ? findMove(command, moves) : undefined;

  if (!move) {
    return [
      {
        title: `${command} - ${characterTitle} Tekken8 Frame Data | TekkenDocs`,
      },
      {
        name: 'description',
        content: `Frame data for ${params.move}.`,
      },
      { name: 'robots', content: 'noindex' },
    ];
  }

  const title = `${move.command} - ${characterTitle} Tekken8 Frame Data | TekkenDocs`;

  const recovery = formatRecovery(move);

  const description = !move
    ? undefined
    : [
        `Startup: ${simplifyFrameValue(move.startup || '')}`,
        `Level: ${move.hitLevel}`,
        `Block: ${simplifyFrameValue(move.block || '')}`,
        `Hit / Counter: ${simplifyFrameValue(move.hit || '') + (move?.counterHit && move.counterHit !== move.hit ? ` / ${simplifyFrameValue(move.counterHit || '')}` : '')}`,
        `Damage: ${move.damage}`,
        recovery && `Recovery: ${recovery}`,
        move.notes,
      ]
        .filter(Boolean)
        .join('\n');

  let image: { url: string; width?: number; height?: number } =
    hasGeneratedOgImage(characterId)
      ? getMoveOgImage(characterId, move)
      : { url: `/t8/avatars/${characterId}-512.png`, width: 512, height: 512 };
  if (move.image?.startsWith('File:')) {
    image = { url: `https://wavu.wiki/t/Special:Redirect/file/${move.image}` };
  }
  if (move.id === 'Paul-CS.2') {
    image = { url: `/t8/moves/${characterId}/Paul_CS.2.gif` };
  }
  let video: string | undefined;
  if (move.video) {
    const base = move.video.replace('File:', '').replace('.mp4', '');
    const prefix = charVideoInfoT8[characterId]?.videoPostFix ?? '-426';
    video = `${cdnUrl}/t8/videos/${characterId}/${base}${prefix}.mp4`;
    if (charVideoInfoT8[characterId]?.gifs) {
      image = { url: `${cdnUrl}/t8/videos/${characterId}/${base}-320.gif` };
    }
  }

  const canonicalPath = `/t8/${characterId}/${command}`;

  return [
    ...generateMetaTags({
      matches,
      title,
      description,
      image,
      url: canonicalPath,
    }),
    ...(video
      ? [
          { property: 'og:video:url', content: video },
          { property: 'og:video:secure_url', content: video },
          { property: 'og:video:width', content: '640' },
          { property: 'og:video:height', content: '360' },
        ]
      : []),
    {
      tagName: 'link',
      rel: 'canonical',
      href: `https://tekkendocs.com${canonicalPath}`,
    },
  ];
};

export const handle: RouteHandle = {
  hideCharacterHeader: true,
};

const findMove = (command: string, moves: Move[]): Move | undefined => {
  return moves.find((move) => commandToUrlSegment(move.command) === command);
};

export default function MoveRoute({ params }: Route.ComponentProps) {
  const { character: characterName, move: command } = params;

  const matches = useMatches();
  const moves = getCharacterFrameDataMoves(matches);
  // resolved before the early returns, so the hook below stays unconditional
  const move = moves ? findMove(command, moves) : undefined;
  const { isFavorite, toggleFavorite } = useIsFavorite(move);

  if (!moves || moves.length === 0) {
    return <div>Missing frame data</div>;
  }
  if (!move) {
    return <div>Not able to find frame data for the move {command}</div>;
  }

  const relatedMoves = getRelatedMoves(move, moves);

  return (
    <ContentContainer enableTopPadding enableBottomPadding>
      <span className="sr-only">Tekken 8</span>
      <div className="mt-2 mb-4 flex items-start gap-2">
        <Heading as="h1" className="flex flex-wrap items-center gap-2">
          <Link to={`/t8/${characterName}`} className="capitalize text-primary">
            {characterName}
          </Link>
          {move.command}
          {move.name ? ` - ${move.name}` : ''}
        </Heading>
        <ShareMoveButton
          characterId={characterName.toLowerCase()}
          move={move}
          size={18}
          className="ml-auto shrink-0"
        />
        <HeartButton
          isFavorite={isFavorite}
          onToggle={toggleFavorite}
          size={18}
          className="shrink-0"
        />
      </div>
      <div className="mt-4 max-w-[600px]">
        <MoveVideo move={move} />
      </div>

      <div className="mt-4">
        <Table>
          <TableBody>
            <TableRow>
              <RowHeader>Hit level</RowHeader>
              <TableCell>{move.hitLevel}</TableCell>
            </TableRow>

            <TableRow>
              <RowHeader>Damage</RowHeader>
              <TableCell>{move.damage}</TableCell>
            </TableRow>
            <TableRow>
              <RowHeader>Startup</RowHeader>
              <TableCell>{move.startup}</TableCell>
            </TableRow>
            <TableRow>
              <RowHeader>Block</RowHeader>
              <TableCell>{move.block}</TableCell>
            </TableRow>
            <TableRow>
              <RowHeader>Hit</RowHeader>
              <TableCell>{move.hit}</TableCell>
            </TableRow>
            <TableRow>
              <RowHeader>Counter hit</RowHeader>
              <TableCell>{move.counterHit}</TableCell>
            </TableRow>
            <TableRow>
              <RowHeader>Recovery frames</RowHeader>
              <TableCell>{move.recovery || 'N/A'}</TableCell>
            </TableRow>
            <TableRow>
              <RowHeader>Recovery state</RowHeader>
              <TableCell>{move.recoveryState || 'N/A'}</TableCell>
            </TableRow>
            <TableRow>
              <RowHeader>Total frames</RowHeader>
              <TableCell>{move.totalFrames || 'N/A'}</TableCell>
            </TableRow>
            {move.altCommands && (
              <TableRow>
                <RowHeader>Alt inputs</RowHeader>
                <TableCell>
                  {move.altCommands.map((altCommand) => (
                    <div key={altCommand}>{altCommand}</div>
                  ))}
                </TableCell>
              </TableRow>
            )}
            <TableRow>
              <RowHeader>Notes</RowHeader>
              <TableCell>
                {move.notes?.split('\n').map((line, index) => (
                  <div key={staticListKey(index)}>{line}</div>
                ))}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
      {relatedMoves.length > 0 && (
        <>
          <h2 className="text-base mt-5 mb-3">Related moves </h2>
          <SimpleMovesTable
            moves={relatedMoves}
            charId={characterName}
            gameRouteId="t8"
          />
        </>
      )}
    </ContentContainer>
  );
}

const RowHeader = ({ children }: React.PropsWithChildren) => (
  <TableHead scope="row" className="font-normal">
    {children}
  </TableHead>
);
