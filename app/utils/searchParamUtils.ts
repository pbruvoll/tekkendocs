/** The search with one parameter changed, or removed when there is no value. Keeps the others, like the language */
export const withSearchParam = (
  search: string,
  name: string,
  value: string | undefined,
) => {
  const params = new URLSearchParams(search);
  if (value === undefined) {
    params.delete(name);
  } else {
    params.set(name, value);
  }
  const result = params.toString();
  return result && `?${result}`;
};
