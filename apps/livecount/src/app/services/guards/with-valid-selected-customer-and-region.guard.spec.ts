import { TestBed } from '@angular/core/testing';
import { GuardResult, Router, UrlTree } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { canActivateWithValidSelectedCustomerAndRegion } from './with-valid-selected-customer-and-region.guard';

describe('canActivateWithValidSelectedCustomer', () => {
  let customerFacade: CustomerFacade;
  let licenseFacade: LicenseFacade;
  let appSettingsFacade: ApplicationSettingsFacade;
  let mepAuthenticationFacade: MepAuthenticateFacade;
  let router: Router;

  beforeEach(() => {
    customerFacade = MockService(CustomerFacade, {
      customerSelected$: EMPTY,
    });

    licenseFacade = MockService(LicenseFacade, {
      licenseCheckedOut$: EMPTY,
    });

    appSettingsFacade = MockService(ApplicationSettingsFacade, {
      isValidRegion$: EMPTY,
    });

    mepAuthenticationFacade = MockService(MepAuthenticateFacade, {
      sessionAcquired$: EMPTY,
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
        { provide: CustomerFacade, useValue: customerFacade },
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: ApplicationSettingsFacade, useValue: appSettingsFacade },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticationFacade },
        { provide: Router, useValue: router },
      ],
    });
  });

  [
    {
      customerSelected: true,
      licenseCheckedOut: true,
      sessionAcquired: true,
      isValidRegion: true,
      expected: true,
    },
    {
      customerSelected: false,
      licenseCheckedOut: true,
      sessionAcquired: true,
      isValidRegion: true,
      expected: ROUTE_PATHS.CUSTOMERS,
    },
    {
      customerSelected: true,
      licenseCheckedOut: true,
      sessionAcquired: true,
      isValidRegion: false,
      expected: ROUTE_PATHS.REGION,
    },
    {
      customerSelected: true,
      licenseCheckedOut: true,
      sessionAcquired: false,
      isValidRegion: true,
      expected: ROUTE_PATHS.API_ERROR,
    },
  ].forEach(({ customerSelected, licenseCheckedOut, sessionAcquired, isValidRegion, expected }) => {
    it(`should return ${expected} if customerSelected is ${customerSelected}, licenseCheckedOut is ${licenseCheckedOut}, sessionAcquired is ${sessionAcquired}, and isValidRegion is ${isValidRegion}`, async () => {
      customerFacade.customerSelected$ = of(customerSelected);
      licenseFacade.licenseCheckedOut$ = of(licenseCheckedOut);
      mepAuthenticationFacade.sessionAcquired$ = of(sessionAcquired);
      appSettingsFacade.isValidRegion$ = of(isValidRegion);

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithValidSelectedCustomerAndRegion(undefined, undefined) as Observable<GuardResult>)
      );

      if (typeof expected === 'boolean') {
        expect(result).toEqual(true);
      } else {
        expect((result as UrlTree).toString()).toEqual(expected);
      }
    });
  });
});
