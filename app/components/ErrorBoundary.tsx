import { isRouteErrorResponse, useRouteError } from 'react-router';
import { ReloadPageHint } from '~/features/reloadPage/ReloadPageHint';
import { type ServerErrorData } from '~/types/ServerError';

export const AppErrorBoundary = () => {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return (
      <div className="prose prose-invert p-4">
        <h1>
          {error.status} {error.statusText}
        </h1>
        <ErrorData data={error.data} />
      </div>
    );
  } else if (error instanceof Error) {
    return (
      <div className="prose prose-invert p-4">
        <h1>Error</h1>
        <p>{error.message}</p>
        <ReloadPageHint />
        <p>The stack trace is:</p>
        <pre>{error.stack}</pre>
      </div>
    );
  } else {
    return (
      <div className="prose prose-invert p-4">
        <h1>Unknown Error</h1>
      </div>
    );
  }
};

type ErrorDataProps = { data: unknown };
const ErrorData = ({ data }: ErrorDataProps) => {
  if (data && typeof data === 'object' && 'title' in data) {
    const serverError = data as ServerErrorData;
    return (
      <div>
        <h2>{serverError.title}</h2>
        {serverError.detail && <p>{serverError.detail}</p>}
        {!!serverError.exception && <p>exception : {serverError.exception}</p>}
        {!!serverError.upstreamErrorResponse && (
          <p>
            upstream error : {JSON.stringify(serverError.upstreamErrorResponse)}
          </p>
        )}
      </div>
    );
  } else if (typeof data === 'string') {
    return data;
  }
  return <p>{JSON.stringify(data)}</p>;
};
