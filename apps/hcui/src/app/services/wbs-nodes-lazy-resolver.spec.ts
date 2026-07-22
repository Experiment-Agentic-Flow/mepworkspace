import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot, RedirectCommand, Router } from '@angular/router';
import { Observable, of, firstValueFrom, lastValueFrom } from 'rxjs';
import { WbsNodesLazyResolver } from './wbs-nodes-lazy-resolver';

const mockRealResolver: jest.Mock<ReturnType<ResolveFn<boolean>>> = jest.fn();

jest.mock(
  '@hcworkspace/hcui/wbs/feature',
  () => ({
    WbsNodesResolver: mockRealResolver,
  }),
  { virtual: true }
);

describe('WbsNodesLazyResolver', () => {
  const dummyRoute = {} as ActivatedRouteSnapshot;
  const dummyState = {} as RouterStateSnapshot;

  const executeResolver = () => {
    const result = TestBed.runInInjectionContext(() => WbsNodesLazyResolver(dummyRoute, dummyState));
    return result instanceof Observable ? result : of(result);
  };

  beforeEach(() => {
    mockRealResolver.mockClear();
  });

  it('should correctly handle when the real resolver returns an Observable', async () => {
    const expectedResult = true;
    mockRealResolver.mockReturnValue(of(expectedResult));

    const result$ = executeResolver();

    expect(result$).toBeInstanceOf(Observable);
    const resolvedValue = await firstValueFrom(result$);
    expect(resolvedValue).toBe(expectedResult);
    expect(mockRealResolver).toHaveBeenCalledTimes(1);
  });

  it('should correctly handle when the real resolver returns a Promise', async () => {
    const expectedResult = true;
    mockRealResolver.mockReturnValue(Promise.resolve(expectedResult));

    const result$ = executeResolver();

    expect(result$).toBeInstanceOf(Observable);
    const resolvedValue = await firstValueFrom(result$);
    expect(resolvedValue).toBe(expectedResult);
    expect(mockRealResolver).toHaveBeenCalledTimes(1);
  });

  it('should correctly handle when the real resolver returns a static boolean value', async () => {
    const expectedResult = true;
    mockRealResolver.mockReturnValue(expectedResult);

    const result$ = executeResolver();

    expect(result$).toBeInstanceOf(Observable);
    const resolvedValue = await firstValueFrom(result$);
    expect(resolvedValue).toBe(expectedResult);
    expect(mockRealResolver).toHaveBeenCalledTimes(1);
  });

  it('should correctly handle when the real resolver returns a RedirectCommand', async () => {
    const redirectCommand = new RedirectCommand(TestBed.inject(Router).parseUrl('/login'));
    mockRealResolver.mockReturnValue(redirectCommand);

    const result$ = executeResolver();

    expect(result$).toBeInstanceOf(Observable);
    const resolvedValue = await firstValueFrom(result$);
    expect(resolvedValue).toBeInstanceOf(RedirectCommand);
    expect(resolvedValue).toBe(redirectCommand);
    expect(mockRealResolver).toHaveBeenCalledTimes(1);
  });
});
