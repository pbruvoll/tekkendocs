import { environment } from '~/constants/environment.server';
import { LocalSheetService } from '~/features/localData/LocalSheetService.server';
import { SheetServiceImpl } from '~/services/sheetServiceImpl.server';
import { type SheetService } from '~/types/SheetService';

export const getSheetService = (): SheetService => {
  return environment.useLocalData
    ? new LocalSheetService()
    : new SheetServiceImpl();
};
