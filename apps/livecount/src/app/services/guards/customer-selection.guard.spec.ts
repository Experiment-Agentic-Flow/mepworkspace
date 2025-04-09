import { TestBed } from '@angular/core/testing';
import { GuardResult, Router, UrlTree } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { firstValueFrom, Observable, of } from 'rxjs';
import { ROUTE_PATHS } from '../../app.constants';
import { canActivateCustomerSelection } from './customer-selection.guard';

describe('canActivateCustomerSelection', () => {
  let estimatesFacade: EstimatesFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let router: Router;

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade);

    mepAuthenticateFacade = MockService(MepAuthenticateFacade);

    router = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: Router, useValue: router },
      ],
    });
  });

  describe('when user is from desktop', () => {
    beforeEach(() => {
      mepAuthenticateFacade.hasIdToken$ = of(false);
    });

    it(`should navigate to "${ROUTE_PATHS.SET_JOB}" if next estimate is NOT set`, async () => {
      // they must await a "setJobActive" message to set the next estimate

      estimatesFacade.nextEstimate$ = of(null);

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateCustomerSelection(undefined, undefined) as Observable<GuardResult>)
      );

      expect((result as UrlTree).toString()).toEqual(`${ROUTE_PATHS.SET_JOB}/`);
    });

    it(`should activate if next estimate IS set`, async () => {
      // for example, when initially creating a job in ContractMaster,
      // it is created without a customer id, and the user must be allowed
      // on the customer route to choose the customer

      estimatesFacade.nextEstimate$ = of({} as EstimateWithCustomerId);

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateCustomerSelection(undefined, undefined) as Observable<GuardResult>)
      );

      expect(result).toBe(true);
    });
  });

  describe('when user is NOT from desktop', () => {
    beforeEach(() => {
      mepAuthenticateFacade.hasIdToken$ = of(true);
    });

    it(`should activate even if next estimate is not set`, async () => {
      estimatesFacade.nextEstimate$ = of(null);

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateCustomerSelection(undefined, undefined) as Observable<GuardResult>)
      );

      expect(result).toBe(true);
    });
  });
});
