import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateWithCustomerId } from '@hcworkspace/shared/estimates/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import jasmine from 'jasmine';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ROUTE_PATHS } from '../../app.constants';

import { HomeGuard } from './home.guard';

describe('HomeGuard', () => {
  let guard: HomeGuard;
  let mepAuthenticateFacade;
  let estimatesFacade;
  let router;

  beforeEach(() => {
    mepAuthenticateFacade = MockService(MepAuthenticateFacade);
    spyOnAllFunctions(mepAuthenticateFacade);

    estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade);

    router = MockService(Router);
    spyOnAllFunctions(router);

    TestBed.configureTestingModule({
      providers: [
        HomeGuard,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: Router, useFactory: () => router },
      ],
    });

    guard = TestBed.inject(HomeGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should return true if is authenticated and has id token', (done) => {
      mepAuthenticateFacade.isAuthenticated$ = of(true);
      mepAuthenticateFacade.hasIdToken$ = of(true);
      estimatesFacade.nextEstimate$ = of(null);

      const route: ActivatedRouteSnapshot = {} as ActivatedRouteSnapshot;

      const spyOnBuildTree = spyOn<any>(guard, 'buildTree');

      guard.canActivate(route).subscribe((result) => {
        expect(result).toEqual(true);
        expect(spyOnBuildTree).not.toHaveBeenCalled();
        done();
      });
    });

    it('should return true if is authenticated and does not have id token but have next estimate', (done) => {
      mepAuthenticateFacade.isAuthenticated$ = of(true);
      mepAuthenticateFacade.hasIdToken$ = of(false);
      estimatesFacade.nextEstimate$ = of({ id: 'test' } as EstimateWithCustomerId);

      const route: ActivatedRouteSnapshot = {} as ActivatedRouteSnapshot;

      const spyOnBuildTree = spyOn<any>(guard, 'buildTree');

      guard.canActivate(route).subscribe((result) => {
        expect(result).toEqual(true);
        expect(spyOnBuildTree).not.toHaveBeenCalled();
        done();
      });
    });

    it('should return build tree if is authenticated and does not have id token and next estimate', (done) => {
      mepAuthenticateFacade.isAuthenticated$ = of(true);
      mepAuthenticateFacade.hasIdToken$ = of(false);
      estimatesFacade.nextEstimate$ = of(null);

      const route: ActivatedRouteSnapshot = <any>{
        data: {
          homeGuard: {
            redirectTo: ROUTE_PATHS.DRAWINGS,
          },
        },
      };

      const drawingsUrl = new UrlTree();
      const spyOnParseUrl = (router.parseUrl as jasmine.Spy ).and.returnValue(drawingsUrl);

      guard.canActivate(route).subscribe((result) => {
        expect(result).toEqual(drawingsUrl);
        expect(spyOnParseUrl).toHaveBeenCalledWith(ROUTE_PATHS.DRAWINGS);
        done();
      });
    });

    it('should return undefine if is not authenticated', (done) => {
      mepAuthenticateFacade.isAuthenticated$ = of(false);
      mepAuthenticateFacade.hasIdToken$ = of(false);
      estimatesFacade.nextEstimate$ = of({ id: 'test' } as EstimateWithCustomerId);

      const route: ActivatedRouteSnapshot = {} as ActivatedRouteSnapshot;

      const spyOnBuildTree = spyOn<any>(guard, 'buildTree');

      guard.canActivate(route).subscribe((result) => {
        expect(result).toEqual(false);
        expect(spyOnBuildTree).not.toHaveBeenCalled();
        done();
      });
    });

  });
});
