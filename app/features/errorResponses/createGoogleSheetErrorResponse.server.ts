import { ServerStatusCode } from '~/types/ServerStatusCode';
import { createErrorResponse } from '~/utils/errorUtils';

const missingSheetMessages = ['Unable to parse range', 'exceeds grid limits'];

const isMissingSheet = (exception: unknown): boolean =>
  exception instanceof Error &&
  missingSheetMessages.some((message) => exception.message.includes(message));

const getGoogleStatus = (exception: unknown): unknown =>
  exception instanceof Error && 'status' in exception
    ? exception.status
    : undefined;

const logWithoutAccessToken = (title: string, exception: unknown) =>
  console.warn(
    `${title}. Google status: ${getGoogleStatus(exception) ?? 'none'}. ${exception}`,
  );

export const createGoogleSheetErrorResponse = (
  exception: unknown,
  sheetName: string,
  spreadSheetDocumentId: string,
) => {
  const title = `Not able to fetch data for sheetname ${sheetName} from spreadsheet ${spreadSheetDocumentId}`;
  logWithoutAccessToken(title, exception);
  return createErrorResponse({
    title,
    status: isMissingSheet(exception)
      ? ServerStatusCode.NotFound
      : ServerStatusCode.ServiceUnavailable,
    exception,
  });
};
