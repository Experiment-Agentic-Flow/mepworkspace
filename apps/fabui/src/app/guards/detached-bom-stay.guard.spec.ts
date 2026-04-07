import { canDeactivateDetachedBomStay } from './detached-bom-stay.guard';

describe('canDeactivateDetachedBomStay', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'opener', {
      value: null,
      configurable: true,
      writable: true,
    });
  });

  it('should allow navigation when not in popup context', () => {
    const result = canDeactivateDetachedBomStay({} as any, {} as any, {} as any, { url: '/login' } as any);

    expect(result).toBe(true);
  });

  it('should block navigation to login in popup context', () => {
    Object.defineProperty(window, 'opener', {
      value: {} as Window,
      configurable: true,
      writable: true,
    });

    const result = canDeactivateDetachedBomStay({} as any, {} as any, {} as any, { url: '/login' } as any);

    expect(result).toBe(false);
  });

  it('should allow non-login navigation in popup context', () => {
    Object.defineProperty(window, 'opener', {
      value: {} as Window,
      configurable: true,
      writable: true,
    });

    const result = canDeactivateDetachedBomStay({} as any, {} as any, {} as any, { url: '/home' } as any);

    expect(result).toBe(true);
  });
});
