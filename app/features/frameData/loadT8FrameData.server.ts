import { type CharacterFrameDataPage } from '~/types/CharacterFrameDataPage';
import { frameDataTableToJson } from '~/utils/frameDataUtils';
import { getSheetService } from '~/utils/sheetServiceUtils.server';

/** Loads the moves of a T8 character, or of every character for mokujin */
export const loadT8FrameData = async (
  characterId: string,
): Promise<CharacterFrameDataPage> => {
  const { tables, characterName, editUrl } =
    await getSheetService().getCharacterData('T8', characterId, 'frameData');
  const normalMoves = tables.find((t) => t.name === 'frames_normal');
  return {
    characterName,
    editUrl,
    moves: normalMoves ? frameDataTableToJson(normalMoves, characterId) : [],
  };
};
