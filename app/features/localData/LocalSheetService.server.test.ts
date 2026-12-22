import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { frameDataTableToJson } from '~/utils/frameDataUtils';
import { LocalSheetService } from './LocalSheetService.server';

const getMoves = async (characterId: string) => {
  const { tables } = await new LocalSheetService().getCharacterData(
    'T8',
    characterId,
    'frameData',
  );
  return frameDataTableToJson(tables[0], characterId);
};

describe('LocalSheetService', () => {
  const characterIds = readdirSync('data/wavuConvertedCsv');

  it.each(characterIds)('should have moves for %s', async (characterId) => {
    const moves = await getMoves(characterId);
    expect(moves.length).toBeGreaterThan(0);
    expect(moves.every((m) => m.command)).toBe(true);
  });

  it('should combine every character except generic for mokujin', async () => {
    const moves = await getMoves('mokujin');
    expect(new Set(moves.map((m) => m.characterId))).toEqual(
      new Set(characterIds.filter((id) => id !== 'generic')),
    );
    expect(moves.some((m) => m.command === 'Command')).toBe(false);
  });

  it.each(['unknown', '../t8'])('should reject character %s', async (id) => {
    await expect(getMoves(id)).rejects.toMatchObject({ init: { status: 404 } });
  });

  it('should reject data which is not in the repo', async () => {
    await expect(
      new LocalSheetService().getCharacterData('T8', 'nina', 'antiStrat'),
    ).rejects.toMatchObject({ init: { status: 404 } });
  });
});
