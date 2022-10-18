import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ROUTE_PATHS } from '../../app.constants';
import { CustomerSelectionGuard } from './customer-selection.guard';

describe('CustomerSelectionGuard', () => {
  let estimatesFacade: EstimatesFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let guard: CustomerSelectionGuard;
  let router: Router;

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade);

    mepAuthenticateFacade = MockService(MepAuthenticateFacade);

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
      ],
    });
    guard = TestBed.inject(CustomerSelectionGuard);
    router = TestBed.inject(Router);
  });

  describe('when user is from desktop', () => {
    beforeEach(() => {
      mepAuthenticateFacade.hasIdToken$ = of(false);
    });

    it(`should navigate to "${ROUTE_PATHS.SET_JOB}" if next estimate is NOT set`, (done) => {
      // they must await a "setJobActive" message to set the next estimate

      estimatesFacade.nextEstimate$ = of(null);

      guard.canActivate().subscribe((result) => {
        let expected = router.parseUrl(`${ROUTE_PATHS.SET_JOB}/`);
        expect(result as UrlTree).toEqual(expected);
        done();
      });
    });

    it(`should activate if next estimate IS set`, (done) => {
      // for example, when initially creating a job in ContractMaster,
      // it is created without a customer id, and the user must be allowed
      // on the customer route to choose the customer

      estimatesFacade.nextEstimate$ = of({} as EstimateWithCustomerId);

      guard.canActivate().subscribe((result) => {
        expect(result).toBe(true);
        done();
      });
    });
  });

  describe('when user is NOT from desktop', () => {
    beforeEach(() => {
      mepAuthenticateFacade.hasIdToken$ = of(true);
    });

    it(`should activate even if next estimate is not set`, (done) => {
      estimatesFacade.nextEstimate$ = of(null);

      guard.canActivate().subscribe((result) => {
        expect(result).toBe(true);
        done();
      });
    });
  });
});
