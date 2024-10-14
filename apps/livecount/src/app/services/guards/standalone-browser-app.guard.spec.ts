import { inject, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';

import { StandaloneBrowserAppGuard } from './standalone-browser-app.guard';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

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

    const result = await subject.canActivate({} as ActivatedRouteSnapshot).toPromise();
    expect(result).toEqual(true);
  });

  it('should not activate when isStandaloneBrowserApp is false and redirect to drawings', async () => {
    authenticateApi.hasIdToken$ = of(false);
    const routerSpy = spyOn(router, 'parseUrl').and.callThrough();
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        standaloneBrowserAppGuard: {
          redirectTo: 'drawings',
        }
      },
    };

    await subject.canActivate(next).toPromise();
    expect(routerSpy).toHaveBeenCalledWith('drawings');
  });
});
