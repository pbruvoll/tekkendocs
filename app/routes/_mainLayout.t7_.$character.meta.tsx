import { PencilIcon } from 'lucide-react';
import {
  data,
  Link,
  type LoaderFunctionArgs,
  type MetaFunction,
  NavLink,
  useLoaderData,
} from 'react-router';
import { ContentContainer } from '~/components/ContentContainer';
import { Heading } from '~/components/ui/heading';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui/table';
import { hasHeaderMap } from '~/constants/hasHeaderMap';
import { tableIdToDisplayName } from '~/constants/tableIdToDisplayName';
import { getSheet } from '~/services/googleSheetService.server';
import { type CharacterFrameData } from '~/types/CharacterFrameData';
import { type Game } from '~/types/Game';
import { type RouteHandle } from '~/types/RouteHandle';
import { cachified } from '~/utils/cache.server';
import { getCacheControlHeaders } from '~/utils/headerUtils';
import { commandToUrlSegment } from '~/utils/moveUtils';
import { generateMetaTags } from '~/utils/seoUtils';
import {
  sheetSectionToTable,
  sheetToSections,
} from '~/utils/sheetUtils.server';

export const loader = async ({ params }: LoaderFunctionArgs) => {
  const character = params.character;
  if (!character) {
    throw new Response(null, {
      status: 400,
      statusText: 'Character cant be empty',
    });
  }

  const game: Game = 'T7';

  const sheetName = `${character}-meta`;
  const key = `${sheetName}|_|${game}`;
  const { sheet, freshValueContext } = await cachified({
    key,
    ttl: 1000 * 30,
    staleWhileRevalidate: 1000 * 60 * 60 * 24 * 3,
    async getFreshValue(context) {
      const sheet = await getSheet(sheetName, game);
      return { sheet, freshValueContext: context };
    },
  });
  if (!sheet) {
    throw new Response(
      `Not able to find data for character ${character} in game ${game}`,
      { status: 500, statusText: 'server error' },
    );
  }

  const { editUrl, rows } = sheet;
  const sheetSections = sheetToSections(rows);
  const tables = sheetSections.map((ss) =>
    sheetSectionToTable({
      name: ss.sectionId,
      sheetSection: ss,
      hasHeader: hasHeaderMap[ss.sectionId],
    }),
  );

  return data(
    { characterName: character, editUrl, tables },
    {
      headers: {
        ...getCacheControlHeaders({ seconds: 60 * 5 }),
        'X-Td-Cachecontext': JSON.stringify(freshValueContext),
      },
    },
  );
};

export const meta: MetaFunction = ({ params, matches }) => {
  const frameData = matches.find(
    (m) => (m.handle as RouteHandle)?.type === 'frameData',
  )?.loaderData;
  if (!frameData) {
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
  const { characterName } = frameData as CharacterFrameData;
  const characterId = characterName.toLocaleLowerCase();
  const characterTitle =
    characterName[0].toUpperCase() + characterName.substring(1);
  const title = `${characterTitle} Tekken 7 Guide | TekkenDocs`;
  const description = `Guide with cheat sheet for ${characterTitle} in Tekken 7`;

  const canonicalPath = `/t7/${characterId}/meta`;

  return [
    ...generateMetaTags({
      matches,
      title,
      description,
      image: { url: `/t7/avatars/${characterTitle}.jpg` },
      url: canonicalPath,
    }),
    {
      tagName: 'link',
      rel: 'canonical',
      href: `https://tekkendocs.com${canonicalPath}`,
    },
  ];
};

export default function Index() {
  const { characterName, editUrl, tables } = useLoaderData<typeof loader>();

  if (tables.length === 0) {
    return <div>Invalid or no data</div>;
  }
  return (
    <>
      <ContentContainer enableTopPadding>
        <div className="flex items-center justify-between">
          <Heading as="h1" className="my-2 capitalize">
            {characterName}
          </Heading>
          <a
            className="flex items-center gap-2 text-primary"
            target="_blank"
            rel="noopener"
            href={editUrl}
          >
            <PencilIcon className="size-3.5" />
            Edit
          </a>
        </div>
        <div className="flex gap-3">
          <NavLink to="../">Frame data</NavLink>
          <NavLink to="">Guide</NavLink>
        </div>
      </ContentContainer>
      <ContentContainer disableXPadding>
        {tables.map((table) => {
          const columnNums = (table.headers || table.rows[0]).map(
            (_, index) => index,
          );
          return (
            <section key={table.name} className="mt-8">
              <ContentContainer>
                <Heading as="h2" size="4" className="mb-4">
                  {tableIdToDisplayName[table.name]}
                </Heading>
              </ContentContainer>
              <Table>
                {table.headers && (
                  <TableHeader>
                    <TableRow>
                      {table.headers.map((h) => (
                        <TableHead key={h}>{h}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                )}
                <TableBody>
                  {table.rows.map((row, _i) => {
                    return (
                      <TableRow key={row[0]}>
                        {columnNums.map((j) => {
                          const cell = row[j] || '';
                          if (table.headers && table.headers[j] === 'Command') {
                            //this is a command, so make it link
                            return (
                              <TableCell key={j}>
                                <Link
                                  className="text-primary"
                                  to={`/t7/${characterName}/${commandToUrlSegment(
                                    cell,
                                  )}`}
                                >
                                  {cell}
                                </Link>
                              </TableCell>
                            );
                          }
                          return <TableCell key={j}>{cell}</TableCell>;
                        })}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </section>
          );
        })}
      </ContentContainer>
    </>
  );
}
