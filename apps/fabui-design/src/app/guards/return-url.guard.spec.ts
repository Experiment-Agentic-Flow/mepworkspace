import { canCaptureReturnUrl } from './return-url.guard';

const returnUrlStorageKey = 'fabui-design.returnUrl';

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

  it('should not store logout route', () => {
    const result = canCaptureReturnUrl(undefined, { url: '/logout' } as any);

    expect(result).toBe(true);
    expect(sessionStorage.getItem(returnUrlStorageKey)).toBeNull();
  });

  it('should not store externalRedirect route', () => {
    const result = canCaptureReturnUrl(undefined, { url: '/externalRedirect' } as any);

    expect(result).toBe(true);
    expect(sessionStorage.getItem(returnUrlStorageKey)).toBeNull();
  });

  it('should not store bom-detached route', () => {
    const result = canCaptureReturnUrl(undefined, { url: '/bom-detached' } as any);

    expect(result).toBe(true);
    expect(sessionStorage.getItem(returnUrlStorageKey)).toBeNull();
  });

  it('should store the return url for normal routes', () => {
    const result = canCaptureReturnUrl(undefined, { url: '/projects/123?tab=info' } as any);

    expect(result).toBe(true);
    expect(sessionStorage.getItem(returnUrlStorageKey)).toBe('/projects/123?tab=info');
  });

  it('should store the home route', () => {
    const result = canCaptureReturnUrl(undefined, { url: '/home' } as any);

    expect(result).toBe(true);
    expect(sessionStorage.getItem(returnUrlStorageKey)).toBe('/home');
  });

  it('should store work-packages route', () => {
    const result = canCaptureReturnUrl(undefined, { url: '/work-packages' } as any);

    expect(result).toBe(true);
    expect(sessionStorage.getItem(returnUrlStorageKey)).toBe('/work-packages');
  });

  it('should overwrite a previously stored url', () => {
    sessionStorage.setItem(returnUrlStorageKey, '/old/url');
    canCaptureReturnUrl(undefined, { url: '/new/url' } as any);

    expect(sessionStorage.getItem(returnUrlStorageKey)).toBe('/new/url');
  });
});
