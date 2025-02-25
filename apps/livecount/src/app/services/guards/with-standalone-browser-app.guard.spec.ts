import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, GuardResult, Router, UrlTree } from '@angular/router';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { canActivateWithStandaloneBrowserApp } from './with-standalone-browser-app.guard';

describe('canActivateWithStandaloneBrowserApp', () => {
  let authenticateApi: AuthenticateApi;
  let router: Router;

  beforeEach(() => {
    authenticateApi = MockService(AuthenticateApi, {
      hasIdToken$: EMPTY,
    });

    router = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: Router, useValue: router },
      ],
    });
  });

  it('should activate when isStandaloneBrowserApp is true', async () => {
    authenticateApi.hasIdToken$ = of(true);

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(
        canActivateWithStandaloneBrowserApp({} as ActivatedRouteSnapshot, undefined) as Observable<GuardResult>
      )
    );

    expect(result).toEqual(true);
  });

  it('should not activate when isStandaloneBrowserApp is false and redirect to drawings', async () => {
    authenticateApi.hasIdToken$ = of(false);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        standaloneBrowserAppGuard: {
          redirectTo: 'drawings',
        },
      },
    };

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithStandaloneBrowserApp(next, undefined) as Observable<GuardResult>)
    );

    expect((result as UrlTree).toString()).toEqual('drawings');
  });
});
