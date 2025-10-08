import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, GuardResult, Router, UrlTree } from '@angular/router';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { LivecountConnectLicenseService } from '../../module-services/livecount-connect-license.service';
import { canActivateWithSelectedProject } from './with-selected-project.guard';

describe('canActivateWithSelectedProject', () => {
  let livecountConnectLicenseService: LivecountConnectLicenseService;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let projectsFacade: ProjectsFacade;
  let router: Router;

  beforeEach(() => {
    livecountConnectLicenseService = MockService(LivecountConnectLicenseService, {
      enableTrimbleConnectProjects$: of(true),
    });

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      hasIdToken$: EMPTY,
    });

    projectsFacade = MockService(ProjectsFacade, {
      selectedProjectId$: EMPTY,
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
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: Router, useValue: router },
      ],
    });
  });

  describe('standalone application', () => {
    beforeEach(() => {
      mepAuthenticateFacade.hasIdToken$ = of(true);
    });

    it(`should not activate route path when projectId is not set`, async () => {
      projectsFacade.selectedProjectId$ = of(null);
      const activatedRouteSnapshot: ActivatedRouteSnapshot = <any>{
        data: {
          projectGuard: {
            redirectTo: ROUTE_PATHS.PROJECTS,
          },
        },
      };

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithSelectedProject(activatedRouteSnapshot, undefined) as Observable<GuardResult>)
      );

      expect((result as UrlTree).toString()).toEqual(ROUTE_PATHS.PROJECTS);
    });

    it(`should activate route path when projectId is set`, async () => {
      projectsFacade.selectedProjectId$ = of('selectedProjectId');
      const activatedRouteSnapshot: ActivatedRouteSnapshot = {} as ActivatedRouteSnapshot;

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithSelectedProject(activatedRouteSnapshot, undefined) as Observable<GuardResult>)
      );

      expect(result).toBe(true);
    });
  });

  describe('not standalone application', () => {
    beforeEach(() => {
      mepAuthenticateFacade.hasIdToken$ = of(false);
    });

    it(`should activate route path even if selectedProjectId is set or not`, async () => {
      projectsFacade.selectedProjectId$ = of(null);
      const activatedRouteSnapshot: ActivatedRouteSnapshot = {} as ActivatedRouteSnapshot;

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithSelectedProject(activatedRouteSnapshot, undefined) as Observable<GuardResult>)
      );

      expect(result).toBe(true);
    });
  });
});
