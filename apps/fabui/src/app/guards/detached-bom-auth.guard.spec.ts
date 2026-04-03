import { TestBed } from '@angular/core/testing';
import { GuardResult, Router, UrlTree } from '@angular/router';
import { BehaviorSubject, firstValueFrom, Observable } from 'rxjs';
import { MepAuthenticateFacade } from '../../../../../libs/shared/platform/mep-authenticate/data-access/src';
import { canActivateDetachedBom } from './detached-bom-auth.guard';

describe('canActivateDetachedBom', () => {
  let validAuthentication$: BehaviorSubject<boolean>;
  let mepAuthenticateFacadeMock: MepAuthenticateFacade;
  let routerMock: Router;

  beforeEach(() => {
    validAuthentication$ = new BehaviorSubject<boolean>(false);

    mepAuthenticateFacadeMock = {
      validAuthentication$: validAuthentication$.asObservable(),
      authenticatedLogin: jest.fn(),
    } as unknown as MepAuthenticateFacade;

    routerMock = {
      parseUrl: jest.fn((url: string) => ({ toString: () => url }) as unknown as UrlTree),
    } as unknown as Router;

    TestBed.configureTestingModule({
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacadeMock },
        { provide: Router, useValue: routerMock },
      ],
    });

    Object.defineProperty(window, 'opener', {
      value: null,
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should allow detached-bom route when opened from a parent window', () => {
    Object.defineProperty(window, 'opener', {
      value: {} as Window,
      configurable: true,
      writable: true,
    });

    const result = TestBed.runInInjectionContext(() =>
      canActivateDetachedBom({} as any, { url: '/detached-bom' } as any)
    );

    expect(result).toBe(true);
    expect(mepAuthenticateFacadeMock.authenticatedLogin).not.toHaveBeenCalled();
    expect(routerMock.parseUrl).not.toHaveBeenCalled();
  });

  it('should allow activation for authenticated users', async () => {
    validAuthentication$.next(true);

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateDetachedBom({} as any, { url: '/detached-bom' } as any) as Observable<GuardResult>)
    );

    expect(result).toBe(true);
    expect(mepAuthenticateFacadeMock.authenticatedLogin).toHaveBeenCalled();
  });

  it('should redirect to login for unauthenticated direct access', async () => {
    validAuthentication$.next(false);

    const resolved = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateDetachedBom({} as any, { url: '/detached-bom' } as any) as Observable<GuardResult>)
    );

    expect(routerMock.parseUrl).toHaveBeenCalledWith('login');
    expect((resolved as UrlTree).toString()).toBe('login');
  });
});
