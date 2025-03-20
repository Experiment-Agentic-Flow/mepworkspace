import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, GuardResult, Router, UrlTree } from '@angular/router';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { LivecountConnectLicenseService } from '../../module-services/livecount-connect-license.service';
import { canActivateWithConnectLicense } from './with-connect-license.guard';

describe('canActivateWithConnectLicense', () => {
  let livecountConnectLicenseService: LivecountConnectLicenseService;
  let router: Router;

  beforeEach(() => {
    livecountConnectLicenseService = MockService(LivecountConnectLicenseService, {
      enableTrimbleConnectProjects$: EMPTY,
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
        { provide: LivecountConnectLicenseService, useValue: livecountConnectLicenseService },
        { provide: Router, useValue: router },
      ],
    });
  });

  it('should activate when enableTrimbleConnectProjects is true', async () => {
    livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithConnectLicense({} as ActivatedRouteSnapshot, undefined) as Observable<GuardResult>)
    );

    expect(result).toEqual(true);
  });

  it('should not activate when enableTrimbleConnectProjects is false and redirect to jobs', async () => {
    livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(false);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        connectLicenseGuard: {
          redirectTo: 'jobs',
        },
      },
    };

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithConnectLicense(next, undefined) as Observable<GuardResult>)
    );

    expect((result as UrlTree).toString()).toEqual('jobs');
  });
});
