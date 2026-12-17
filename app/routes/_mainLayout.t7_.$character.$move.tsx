import {
  data,
  Link,
  type LoaderFunctionArgs,
  type MetaFunction,
  useLoaderData,
} from 'react-router';
import { ContentContainer } from '~/components/ContentContainer';
import { Heading } from '~/components/ui/heading';
import { Table, TableBody, TableCell, TableRow } from '~/components/ui/table';
import { google } from '~/google.server';
import { ServerStatusCode } from '~/types/ServerStatusCode';
import { getCacheControlHeaders } from '~/utils/headerUtils';
import { commandToUrlSegment } from '~/utils/moveUtils';
import { getOrigin } from '~/utils/seoUtils';

export const loader = async ({ params }: LoaderFunctionArgs) => {
  const character = params.character;
  const move = params.move;
  if (!character) {
    throw new Response(null, {
      status: ServerStatusCode.BadRequest,
      statusText: 'Character cant be empty',
    });
  }

  if (!move) {
    throw new Response(null, {
      status: ServerStatusCode.BadRequest,
      statusText: 'Move cant be empty',
    });
  }

  const target = ['https://www.googleapis.com/auth/spreadsheets.readonly'];
  const jwt = new google.auth.JWT({
    email: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
    scopes: target,
    key: (process.env.GOOGLE_SHEETS_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
  });

  const sheets = google.sheets({ version: 'v4', auth: jwt });
  let rows: any[][];

  const response = await sheets.spreadsheets.values
    .get({
      spreadsheetId: '1p-QCqB_Tb1GNX0KaicHr0tZwKa1taK5XeNvMr1N3D64',
      range: character, // sheet name
    })
    .catch(() => {
      throw data(null, {
        status: ServerStatusCode.ServerError,
        statusText: 'server error',
      });
    });

  if (!response.data.values) {
    throw data('not found', {
      status: ServerStatusCode.NotFound,
      statusText: 'Not found 2',
    });
  }

  rows = response.data.values;

  if (rows[0][0] !== '#frames_normal' || rows.length < 3) {
    throw data('no frame data found', {
      status: ServerStatusCode.NotFound,
      statusText: 'Not found 2',
    });
  }
  const dataHeaders = rows[1];
  const moveRow = rows.find(
    (row) => row[0] && commandToUrlSegment(row[0]) === move,
  );
  if (!moveRow) {
    throw data('move not found in frame data', {
      status: ServerStatusCode.NotFound,
      statusText: 'Not found 4',
    });
  }

  return data(
    { characterName: character, dataHeaders, moveRow },
    {
      headers: getCacheControlHeaders({ seconds: 60 * 5 }),
    },
  );
};

export const headers = () => getCacheControlHeaders({ seconds: 60 * 5 });

export const meta: MetaFunction<typeof loader> = ({
  loaderData,
  params,
  matches,
}) => {
  const character = params.character;
  const move = params.move;
  if (!loaderData || !character) {
    return [
      {
        title: 'TekkenDocs - Uknown character',
      },
      {
        description: `There is no character with the ID of ${params.character}.`,
      },
    ];
  }

  const { dataHeaders, moveRow }: { dataHeaders: string[]; moveRow: string[] } =
    loaderData;

  const characterId = character?.toLocaleLowerCase();
  const characterTitle = character[0].toUpperCase() + character.substring(1);

  const title = `${move} - ${characterTitle} Tekken7 Frame Data | TekkenDocs`;
  const description = dataHeaders
    .map((header, index) => `${header}:   ${moveRow[index] || ''}`)
    .join('\n');

  return [
    { title },
    { description },
    { property: 'og:title', content: title },
    { property: 'description', content: description },
    { property: 'og:description', content: description },
    {
      property: 'og:image',
      content: `${getOrigin(matches)}/t7/avatars/${characterTitle}.jpg`,
    },
    {
      tagName: 'link',
      rel: 'canonical',
      href: `https://tekkendocs.com/t7/${characterId}/${move}`,
    },
  ];
};

export default function Move() {
  const {
    dataHeaders: headers,
    moveRow,
    characterName,
  } = useLoaderData<typeof loader>();

  return (
    <ContentContainer enableTopPadding enableBottomPadding>
      <Heading as="h1" className="mt-2 mb-4 capitalize">
        <Link
          className="text-primary decoration-primary/25 underline-offset-2 hover:underline"
          to={`/${characterName}`}
        >
          {characterName}{' '}
        </Link>
        : {moveRow[0]}
      </Heading>
      <Table>
        <TableBody>
          {headers.slice(1).map((header, i) => {
            return (
              <TableRow key={header}>
                <TableCell>{header}</TableCell>
                <TableCell>{moveRow[i + 1] || ''}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </ContentContainer>
  );
}
