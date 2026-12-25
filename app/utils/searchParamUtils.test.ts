import { describe, expect, it } from 'vitest';
import { withSearchParam } from './searchParamUtils';

describe('withSearchParam', () => {
  it('keeps the other parameters', () => {
    expect(withSearchParam('?lang=ja', 'design', 'new')).toBe(
      '?lang=ja&design=new',
    );
    expect(withSearchParam('?lang=ja&design=new', 'lang', 'ko')).toBe(
      '?lang=ko&design=new',
    );
  });

  it('removes a parameter without a value', () => {
    expect(withSearchParam('?lang=ja&design=new', 'design', undefined)).toBe(
      '?lang=ja',
    );
    expect(withSearchParam('?design=new', 'design', undefined)).toBe('');
  });
});
