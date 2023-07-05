import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ROUTE_PATHS } from '../../app.constants';
import { LivecountConnectLicenseService } from '../../module-services/livecount-connect-license.service';
import { ProjectGuard } from './project.guard';

describe('ProjectGuard', () => {
  let guard: ProjectGuard;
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

    TestBed.configureTestingModule({
      providers: [
        { provide: LivecountConnectLicenseService, useValue: livecountConnectLicenseService },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: ProjectsFacade, useValue: projectsFacade },
      ],
    });

    guard = TestBed.inject(ProjectGuard);
    router = TestBed.inject(Router);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  describe('standalone application', () => {
    beforeEach(() => {
      mepAuthenticateFacade.hasIdToken$ = of(true);
    });

    it(`should not activate route path when projectId is not set`, (done) => {
      projectsFacade.selectedProjectId$ = of(null);
      const activatedRouteSnapshot: ActivatedRouteSnapshot = <any>{
        data: {
          projectGuard: {
            redirectTo: ROUTE_PATHS.PROJECTS,
          },
        },
      };

      guard.canActivate(activatedRouteSnapshot).subscribe((result) => {
        let expected = router.parseUrl(ROUTE_PATHS.PROJECTS);

        expect(result as UrlTree).toEqual(expected);
        done();
      });
    });

    it(`should activate route path when projectId is set`, (done) => {
      projectsFacade.selectedProjectId$ = of('selectedProjectId');
      const activatedRouteSnapshot: ActivatedRouteSnapshot = {} as ActivatedRouteSnapshot;

      guard.canActivate(activatedRouteSnapshot).subscribe((result) => {
        expect(result).toBeTruthy();
        done();
      });
    });
  });

  describe('not standalone application', () => {
    beforeEach(() => {
      mepAuthenticateFacade.hasIdToken$ = of(false);
    });

    it(`should activate route path even if selectedProjectId is set or not`, (done) => {
      projectsFacade.selectedProjectId$ = of(null);
      const activatedRouteSnapshot: ActivatedRouteSnapshot = {} as ActivatedRouteSnapshot;

      guard.canActivate(activatedRouteSnapshot).subscribe((result) => {
        expect(result).toBeTruthy();
        done();
      });
    });
  });
});
