import { inject, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, of } from 'rxjs';
import { LivecountConnectLicenseService } from '../../module-services/livecount-connect-license.service';
import { ConnectLicenseGuard } from './connect-license.guard';

describe('ConnectLicenseGuard', () => {
  let subject: ConnectLicenseGuard;
  let livecountConnectLicenseService: LivecountConnectLicenseService;
  let router: Router;

  beforeEach(() => {
    livecountConnectLicenseService = MockService(LivecountConnectLicenseService, {
      enableTrimbleConnectProjects$: EMPTY,
    });

    router = MockService(Router);

    TestBed.configureTestingModule({
      providers: [
        { provide: LivecountConnectLicenseService, useValue: livecountConnectLicenseService },
        { provide: Router, useFactory: () => router },
      ],
    });

    subject = TestBed.inject(ConnectLicenseGuard);
  });

  it('should inject the guard', inject([ConnectLicenseGuard], (guard: ConnectLicenseGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should activate when enableTrimbleConnectProjects is true', async () => {
    livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);

    const result = await firstValueFrom(subject.canActivate({} as ActivatedRouteSnapshot));
    expect(result).toEqual(true);
  });

  it('should not activate when enableTrimbleConnectProjects is false and redirect to jobs', async () => {
    livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(false);
    const routerSpy = jest.spyOn(router, 'parseUrl').mockReturnValue(new UrlTree());
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        connectLicenseGuard: {
          redirectTo: 'jobs',
        },
      },
    };

    await firstValueFrom(subject.canActivate(next));
    expect(routerSpy).toHaveBeenCalledWith('jobs');
  });
});
