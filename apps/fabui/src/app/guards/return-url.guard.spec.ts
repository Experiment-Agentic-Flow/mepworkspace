import { canCaptureReturnUrl } from './return-url.guard';

const returnUrlStorageKey = 'fabui.returnUrl';

describe('canCaptureReturnUrl', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('should return true when no url is provided', () => {
    const result = canCaptureReturnUrl(undefined, undefined);

    expect(result).toBe(true);
    expect(sessionStorage.getItem(returnUrlStorageKey)).toBeNull();
  });

  it('should not store blocked routes', () => {
    const result = canCaptureReturnUrl(undefined, { url: '/login' } as any);

    expect(result).toBe(true);
    expect(sessionStorage.getItem(returnUrlStorageKey)).toBeNull();
  });

  it('should not store detached-bom route', () => {
    const result = canCaptureReturnUrl(undefined, { url: '/detached-bom' } as any);

    expect(result).toBe(true);
    expect(sessionStorage.getItem(returnUrlStorageKey)).toBeNull();
  });

  it('should store the return url for normal routes', () => {
    const result = canCaptureReturnUrl(undefined, { url: '/projects/123?tab=info' } as any);

    expect(result).toBe(true);
    expect(sessionStorage.getItem(returnUrlStorageKey)).toBe('/projects/123?tab=info');
  });
});
