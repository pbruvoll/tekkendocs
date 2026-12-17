export const withHttpsFromProxy = (url: URL, request: Request): URL => {
  const pageUrl = new URL(url);
  if (proxyReceivedHttps(request)) {
    pageUrl.protocol = 'https:';
  }
  return pageUrl;
};

const proxyReceivedHttps = (request: Request): boolean =>
  request.headers.get('x-forwarded-proto')?.split(',')[0].trim() === 'https';
