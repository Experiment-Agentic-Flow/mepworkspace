import { inject, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, of } from 'rxjs';
import { StandaloneBrowserAppGuard } from './standalone-browser-app.guard';

describe('StandaloneBrowserAppGuard', () => {
  let subject: StandaloneBrowserAppGuard;
  let authenticateApi: AuthenticateApi;
  let router: Router;

  beforeEach(() => {
    authenticateApi = MockService(AuthenticateApi, {
      hasIdToken$: EMPTY,
    });

    router = MockService(Router);

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: Router, useFactory: () => router },
      ],
    });

    subject = TestBed.inject(StandaloneBrowserAppGuard);
  });

  it('should inject the guard', inject([StandaloneBrowserAppGuard], (guard: StandaloneBrowserAppGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should activate when isStandaloneBrowserApp is true', async () => {
    authenticateApi.hasIdToken$ = of(true);

    const result = await firstValueFrom(subject.canActivate({} as ActivatedRouteSnapshot));
    expect(result).toEqual(true);
  });

  it('should not activate when isStandaloneBrowserApp is false and redirect to drawings', async () => {
    authenticateApi.hasIdToken$ = of(false);
    const routerSpy = jest.spyOn(router, 'parseUrl').mockReturnValue(new UrlTree());
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        standaloneBrowserAppGuard: {
          redirectTo: 'drawings',
        },
      },
    };

    await firstValueFrom(subject.canActivate(next));
    expect(routerSpy).toHaveBeenCalledWith('drawings');
  });
});
