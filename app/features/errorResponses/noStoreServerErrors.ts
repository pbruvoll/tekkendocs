import { type MiddlewareFunction } from 'react-router';

// a CDN can cache a 500 too, since the headers functions of the routes also run for error pages
export const noStoreServerErrors: MiddlewareFunction<Response> = async (
  _args,
  next,
) => {
  const response = await next();
  if (response.status >= 500) {
    response.headers.set('Cache-Control', 'no-store');
  }
  return response;
};
