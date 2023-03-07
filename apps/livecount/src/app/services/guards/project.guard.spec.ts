import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ROUTE_PATHS } from '../../app.constants';
import { ProjectGuard } from './project.guard';

describe('ProjectGuard', () => {
  let guard: ProjectGuard;
  let projectsFacade: ProjectsFacade;
  let router: Router;

  beforeEach(() => {
    projectsFacade = MockService(ProjectsFacade, {
      selectedProjectId$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [{ provide: ProjectsFacade, useValue: projectsFacade }],
    });

    guard = TestBed.inject(ProjectGuard);
    router = TestBed.inject(Router);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it(`should not navigate to "${ROUTE_PATHS.PROJECTS}" route path when projectId is not set`, (done) => {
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

  it(`should not navigate to "${ROUTE_PATHS.JOBS}" route path when projectId is set`, (done) => {
    projectsFacade.selectedProjectId$ = of('selectedProjectId');
    const activatedRouteSnapshot: ActivatedRouteSnapshot = {} as ActivatedRouteSnapshot;

    guard.canActivate(activatedRouteSnapshot).subscribe((result) => {
      expect(result).toBeTruthy();
      done();
    });
  });
});
