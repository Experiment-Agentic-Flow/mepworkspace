import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TermsOfServiceFacade } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { EMPTY, Observable, of } from 'rxjs';
import { AccessGuard } from './with-valid-selected-customer-region-and-accepted-terms.guard';

describe('AccessGuard', () => {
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

    const routerStub: Router = {
      parseUrl: () => of(),
    } as any;

    TestBed.configureTestingModule({
      providers: [
        AccessGuard,
        { provide: CustomerFacade, useFactory: () => customerFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: TermsOfServiceFacade, useFactory: () => termsOfServiceFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacade },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticationFacade },

        { provide: Router, useFactory: () => routerStub },
      ],
    });
  });

  it('should activate route when the information about the user and selected customer is acquired', () => {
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
    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);
    jest.spyOn(accessGuard, 'buildTree');
    const emits = [];
    (accessGuard.canActivate(<any>{}, <any>{}) as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(accessGuard.buildTree).not.toHaveBeenCalled();
    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });

  it(`should navigate to customers route when there is no customer selected 
    and set the return url when returnUrl contains create-estimate`, () => {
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

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);
    const customerUrl = new UrlTree();
    jest.spyOn(accessGuard, 'buildTree').mockReturnValue(of(customerUrl));
    const emits = [];
    (accessGuard.canActivate(<any>{}, <any>{ url: 'create-estimate?id=123456' }) as Observable<boolean>).subscribe(
      (result) => emits.push(result)
    );

    expect(accessGuard.buildTree).toHaveBeenCalledWith('customers', { returnUrl: 'create-estimate?id=123456' });
    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(customerUrl);
  });

  it('should navigate to customers route when there is no customer selected', () => {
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
    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const customerUrl = new UrlTree();
    const spyOnBuildTree = jest.spyOn(accessGuard, 'buildTree').mockReturnValue(of(customerUrl));

    const emits = [];
    (accessGuard.canActivate(<any>{}, <any>{ url: '' }) as Observable<boolean>).subscribe((result) =>
      emits.push(result)
    );

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(customerUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('customers');
  });

  it('should navigate to region route when there is no region for selected customer', () => {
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
    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const regionUrl = new UrlTree();
    const spyOnBuildTree = jest.spyOn(accessGuard, 'buildTree').mockReturnValue(of(regionUrl));

    const emits = [];
    (accessGuard.canActivate(<any>{}, <any>{}) as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(regionUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('region');
  });

  it('should navigate to apiError route when the licensing information is not acquired', () => {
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
    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const apiErrorUrl = new UrlTree();
    const spyOnBuildTree = jest.spyOn(accessGuard, 'buildTree').mockReturnValue(of(apiErrorUrl));

    const emits = [];
    (accessGuard.canActivate(<any>{}, <any>{}) as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(apiErrorUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('apiError');
  });

  it('should return a UrlTree on buildTree', () => {
    const router: Router = TestBed.inject(Router);
    const urlTree = new UrlTree();
    jest.spyOn(router, 'parseUrl').mockReturnValue(urlTree);

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);
    const emits = [];
    accessGuard.buildTree('').subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toBe(urlTree);
  });

  it('should logout when terms are not accepted', () => {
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
    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const spylogout = jest.spyOn(authfacade, 'logout');

    const emits = [];
    (accessGuard.canActivate(<any>{}, <any>{}) as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toBeFalsy();
    expect(spylogout).toHaveBeenCalled();
  });
});
