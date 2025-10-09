import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { canActivateCustomerSelection } from './customer-selection.guard';

describe('canActivateCustomerSelection', () => {
  let livecountJobsFacade: LivecountJobsFacade;
  let authenticateApi: AuthenticateApi;
  let router: Router;

  beforeEach(() => {
    livecountJobsFacade = MockService(LivecountJobsFacade, {
      get pendingJobToSelect() {
        return signal(null);
      },
    });

    authenticateApi = MockService(AuthenticateApi);

    router = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: LivecountJobsFacade, useValue: livecountJobsFacade },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: Router, useValue: router },
      ],
    });
  });

  describe('when user is from desktop', () => {
    beforeEach(() => {
      authenticateApi.hasIdToken = signal(false);
    });

    it(`should navigate to "${ROUTE_PATHS.SET_JOB}" if next estimate is NOT set`, async () => {
      // they must await a "setJobActive" message to set the next estimate

      jest.spyOn(livecountJobsFacade, 'pendingJobToSelect').mockImplementation(signal(null));

      const result = await TestBed.runInInjectionContext(() => canActivateCustomerSelection(undefined, undefined));

      expect((result as UrlTree).toString()).toEqual(`${ROUTE_PATHS.SET_JOB}/`);
    });

    it(`should activate if next estimate IS set`, async () => {
      // for example, when initially creating a job in ContractMaster,
      // it is created without a customer id, and the user must be allowed
      // on the customer route to choose the customer

      jest
        .spyOn(livecountJobsFacade, 'pendingJobToSelect')
        .mockImplementation(signal<EstimateWithCustomerId>({} as EstimateWithCustomerId));

      const result = await TestBed.runInInjectionContext(() => canActivateCustomerSelection(undefined, undefined));

      expect(result).toBe(true);
    });
  });

  describe('when user is NOT from desktop', () => {
    beforeEach(() => {
      authenticateApi.hasIdToken = signal(true);
    });

    it(`should activate even if next estimate is not set`, async () => {
      jest.spyOn(livecountJobsFacade, 'pendingJobToSelect').mockImplementation(signal(null));

      const result = await TestBed.runInInjectionContext(() => canActivateCustomerSelection(undefined, undefined));

      expect(result).toBe(true);
    });
  });
});
