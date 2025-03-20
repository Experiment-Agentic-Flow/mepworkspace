import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, GuardResult, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TermsOfServiceFacade } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { canActivateWithValidSelectedCustomerRegionAndAcceptedTerms } from './with-valid-selected-customer-region-and-accepted-terms.guard';

describe('canActivateWithValidSelectedCustomerRegionAndAcceptedTerms', () => {
  let router: Router;

  beforeEach(() => {
    const customerFacade = {
      get customerSelected$() {
        return EMPTY;
      },
    };
    const licenseFacade = {
      get licenseCheckedOut$() {
        return EMPTY;
      },
      get flagsByGroupLoaded$() {
        return EMPTY;
      },
    };
    const termsOfServiceFacade = {
      get isTermsAccepted$() {
        return EMPTY;
      },
    };
    const appSettingsFacade = {
      get isValidRegion$() {
        return EMPTY;
      },
    };
    const mepAuthenticationFacade = {
      logout: () => {},
      get sessionAcquired$() {
        return EMPTY;
      },
    };

    router = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: CustomerFacade, useFactory: () => customerFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: TermsOfServiceFacade, useFactory: () => termsOfServiceFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacade },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticationFacade },

        { provide: Router, useValue: router },
      ],
    });
  });

  it('should activate route when the information about the user and selected customer is acquired', async () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const licenseFacade = TestBed.inject(LicenseFacade);
    const termsFacade = TestBed.inject(TermsOfServiceFacade);
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    const authfacade = TestBed.inject(MepAuthenticateFacade);

    jest.spyOn(customerFacade, 'customerSelected$', 'get').mockReturnValue(of(true));
    jest.spyOn(licenseFacade, 'licenseCheckedOut$', 'get').mockReturnValue(of(true));
    jest.spyOn(appSettingsFacade, 'isValidRegion$', 'get').mockReturnValue(of(true));
    jest.spyOn(termsFacade, 'isTermsAccepted$', 'get').mockReturnValue(of(true));
    jest.spyOn(authfacade, 'sessionAcquired$', 'get').mockReturnValue(of(true));

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(
        canActivateWithValidSelectedCustomerRegionAndAcceptedTerms(
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot
        ) as Observable<GuardResult>
      )
    );
    expect(result).toEqual(true);
  });

  it(`should navigate to customers route when there is no customer selected 
    and set the return url when returnUrl contains create-estimate`, async () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const licenseFacade = TestBed.inject(LicenseFacade);
    const termsFacade = TestBed.inject(TermsOfServiceFacade);
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    const authfacade = TestBed.inject(MepAuthenticateFacade);

    jest.spyOn(customerFacade, 'customerSelected$', 'get').mockReturnValue(of(false));
    jest.spyOn(licenseFacade, 'licenseCheckedOut$', 'get').mockReturnValue(of(true));
    jest.spyOn(appSettingsFacade, 'isValidRegion$', 'get').mockReturnValue(of(true));
    jest.spyOn(termsFacade, 'isTermsAccepted$', 'get').mockReturnValue(of(true));
    jest.spyOn(authfacade, 'sessionAcquired$', 'get').mockReturnValue(of(true));

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(
        canActivateWithValidSelectedCustomerRegionAndAcceptedTerms(
          {} as ActivatedRouteSnapshot,
          { url: 'create-estimate?id=123456' } as RouterStateSnapshot
        ) as Observable<GuardResult>
      )
    );

    expect((result as UrlTree).toString()).toEqual('customers');
    expect((result as UrlTree).queryParams).toEqual({ returnUrl: 'create-estimate?id=123456' });
  });

  it('should navigate to customers route when there is no customer selected', async () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const licenseFacade = TestBed.inject(LicenseFacade);
    const termsFacade = TestBed.inject(TermsOfServiceFacade);
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    const authfacade = TestBed.inject(MepAuthenticateFacade);

    jest.spyOn(customerFacade, 'customerSelected$', 'get').mockReturnValue(of(false));
    jest.spyOn(licenseFacade, 'licenseCheckedOut$', 'get').mockReturnValue(of(true));
    jest.spyOn(appSettingsFacade, 'isValidRegion$', 'get').mockReturnValue(of(true));
    jest.spyOn(termsFacade, 'isTermsAccepted$', 'get').mockReturnValue(of(true));
    jest.spyOn(authfacade, 'sessionAcquired$', 'get').mockReturnValue(of(true));

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(
        canActivateWithValidSelectedCustomerRegionAndAcceptedTerms(
          {} as ActivatedRouteSnapshot,
          { url: '' } as RouterStateSnapshot
        ) as Observable<GuardResult>
      )
    );

    expect((result as UrlTree).toString()).toEqual('customers');
  });

  it('should navigate to region route when there is no region for selected customer', async () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const licenseFacade = TestBed.inject(LicenseFacade);
    const termsFacade = TestBed.inject(TermsOfServiceFacade);
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    const authfacade = TestBed.inject(MepAuthenticateFacade);

    jest.spyOn(customerFacade, 'customerSelected$', 'get').mockReturnValue(of(true));
    jest.spyOn(licenseFacade, 'licenseCheckedOut$', 'get').mockReturnValue(of(true));
    jest.spyOn(appSettingsFacade, 'isValidRegion$', 'get').mockReturnValue(of(false));
    jest.spyOn(termsFacade, 'isTermsAccepted$', 'get').mockReturnValue(of(true));
    jest.spyOn(authfacade, 'sessionAcquired$', 'get').mockReturnValue(of(true));

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(
        canActivateWithValidSelectedCustomerRegionAndAcceptedTerms(
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot
        ) as Observable<GuardResult>
      )
    );

    expect((result as UrlTree).toString()).toEqual('region');
  });

  it('should navigate to apiError route when the licensing information is not acquired', async () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const licenseFacade = TestBed.inject(LicenseFacade);
    const termsFacade = TestBed.inject(TermsOfServiceFacade);
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    const authfacade = TestBed.inject(MepAuthenticateFacade);

    jest.spyOn(customerFacade, 'customerSelected$', 'get').mockReturnValue(of(true));
    jest.spyOn(licenseFacade, 'licenseCheckedOut$', 'get').mockReturnValue(of(false));
    jest.spyOn(appSettingsFacade, 'isValidRegion$', 'get').mockReturnValue(of(true));
    jest.spyOn(termsFacade, 'isTermsAccepted$', 'get').mockReturnValue(of(true));
    jest.spyOn(authfacade, 'sessionAcquired$', 'get').mockReturnValue(of(false));

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(
        canActivateWithValidSelectedCustomerRegionAndAcceptedTerms(
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot
        ) as Observable<GuardResult>
      )
    );

    expect((result as UrlTree).toString()).toEqual('apiError');
  });

  it('should logout when terms are not accepted', async () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const licenseFacade = TestBed.inject(LicenseFacade);
    const termsFacade = TestBed.inject(TermsOfServiceFacade);
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    const authfacade = TestBed.inject(MepAuthenticateFacade);

    jest.spyOn(customerFacade, 'customerSelected$', 'get').mockReturnValue(of(true));
    jest.spyOn(licenseFacade, 'licenseCheckedOut$', 'get').mockReturnValue(of(true));
    jest.spyOn(appSettingsFacade, 'isValidRegion$', 'get').mockReturnValue(of(true));
    jest.spyOn(termsFacade, 'isTermsAccepted$', 'get').mockReturnValue(of(false));
    jest.spyOn(authfacade, 'sessionAcquired$', 'get').mockReturnValue(of(true));

    const spylogout = jest.spyOn(authfacade, 'logout');

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(
        canActivateWithValidSelectedCustomerRegionAndAcceptedTerms(
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot
        ) as Observable<GuardResult>
      )
    );

    expect(result).toBeFalsy();
    expect(spylogout).toHaveBeenCalled();
  });
});
