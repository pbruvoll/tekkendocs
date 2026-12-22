import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseCsv } from '~/features/guideLanguage/csvUtils.server';
import {
  type SheetObject,
  spreadSheetToSheetId,
} from '~/services/googleSheetService.server';
import { type CharacterDataType } from '~/types/CharacterDataType';
import { type CharacterPageData } from '~/types/CharacterPageData';
import { type Game } from '~/types/Game';
import { type GameDataType } from '~/types/GameDataType';
import { ServerStatusCode } from '~/types/ServerStatusCode';
import { type SheetService } from '~/types/SheetService';
import { createErrorResponse } from '~/utils/errorUtils';

const frameDataDir = 'data/wavuConvertedCsv';

/** Google sheets leaves out the empty cells at the end of a row */
const trimEmptyEnd = (row: string[]): string[] => {
  let end = row.length;
  while (end > 0 && row[end - 1] === '') {
    end--;
  }
  return row.slice(0, end);
};

const readFrameDataRows = (characterId: string): string[][] =>
  parseCsv(
    readFileSync(
      join(frameDataDir, characterId, `${characterId}-special.csv`),
      'utf-8',
    ),
  ).map(trimEmptyEnd);

/** Combines the characters in the same way as utils/uploadCsv.py */
const readMokujinRows = (characterIds: string[]): string[][] =>
  characterIds
    .filter((id) => id !== 'generic')
    .flatMap((id, index) => readFrameDataRows(id).slice(index === 0 ? 0 : 1));

/**
 * Serves the frame data from the csv files in the repo, which are the files uploaded
 * to google sheets. Makes it possible to run the app without a google api key.
 */
export class LocalSheetService implements SheetService {
  async getCharacterData(
    game: Game,
    characterId: string,
    dataType: CharacterDataType,
  ): Promise<CharacterPageData> {
    if (game !== 'T8' || dataType !== 'frameData') {
      throw createErrorResponse({
        title: `There is no local ${game} data of type ${dataType}. Use "npm run dev" with a google api key to see it`,
        status: ServerStatusCode.NotFound,
      });
    }

    const characterIds = readdirSync(frameDataDir).sort();
    if (characterId !== 'mokujin' && !characterIds.includes(characterId)) {
      throw createErrorResponse({
        title: `There is no local frame data for character ${characterId}`,
        status: ServerStatusCode.NotFound,
      });
    }

    const [headers, ...rows] =
      characterId === 'mokujin'
        ? readMokujinRows(characterIds)
        : readFrameDataRows(characterId);

    return {
      characterName: characterId,
      dataType,
      editUrl: `https://docs.google.com/spreadsheets/d/${spreadSheetToSheetId[game]}`,
      game,
      tables: [{ name: 'frames_normal', headers, rows }],
    };
  }

  async getGameData(
    _game: Game,
    _dataType: GameDataType,
  ): Promise<SheetObject> {
    throw createErrorResponse({
      title: 'getGameData is not yet implemented',
      status: ServerStatusCode.NotFound,
    });
  }
}
