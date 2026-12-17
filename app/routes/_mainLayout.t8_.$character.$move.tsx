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
import { cdnUrl, charVideoInfoT8 } from '~/services/staticDataService';
import { type Move } from '~/types/Move';
import { type RouteHandle } from '~/types/RouteHandle';
import { getCharacterFrameDataMoves } from '~/utils/characterPageUtils';
import { getRelatedMoves } from '~/utils/frameDataUtils';
import { formatRecovery, simplifyFrameValue } from '~/utils/frameDataViewUtils';
import { getCacheControlHeaders } from '~/utils/headerUtils';
import { commandToUrlSegment } from '~/utils/moveUtils';
import { getOrigin } from '~/utils/seoUtils';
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
        description: `There is no character with the ID of ${params.character}.`,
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
        description: `Frame data for ${params.move}.`,
      },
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

  const origin = getOrigin(matches);
  const avatar = `${origin}/t8/avatars/${characterId}-512.png`;
  let image = move.image?.startsWith('File:')
    ? `https://wavu.wiki/t/Special:Redirect/file/${move.image}`
    : avatar;

  if (move.id === 'Paul-CS.2') {
    image = `${origin}/t8/moves/${characterId}/Paul_CS.2.gif`;
  }
  let video: string | undefined;
  if (move.video) {
    const base = move.video.replace('File:', '').replace('.mp4', '');
    const prefix = charVideoInfoT8[characterId]?.videoPostFix ?? '-426';
    video = `${cdnUrl}/t8/videos/${characterId}/${base}${prefix}.mp4`;
    if (charVideoInfoT8[characterId]?.gifs) {
      image = `${cdnUrl}/t8/videos/${characterId}/${base}-320.gif`;
    }
  }

  return [
    { title },
    { description },
    { property: 'og:title', content: title },
    { property: 'description', content: description },
    { property: 'og:description', content: description },
    { property: 'og:image', content: image },
    // only the avatar has a known size, the other images vary
    ...(image === avatar
      ? [
          { property: 'og:image:width', content: '512' },
          { property: 'og:image:height', content: '512' },
        ]
      : []),
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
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
      href: `https://tekkendocs.com/t8/${characterId}/${command}`,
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
      <Heading as="h1" className="mt-2 mb-4 flex items-start gap-2">
        <span className="flex flex-wrap items-center gap-2">
          <Link to={`/t8/${characterName}`} className="capitalize text-primary">
            {characterName}
          </Link>
          {move.command}
          {move.name ? ` - ${move.name}` : ''}
        </span>
        <HeartButton
          isFavorite={isFavorite}
          onToggle={toggleFavorite}
          size={18}
          className="ml-auto shrink-0"
        />
      </Heading>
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
              <RowHeader>Notes</RowHeader>
              <TableCell>
                {move.notes?.split('\n').map((line, index) => (
                  <div key={index}>{line}</div>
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
