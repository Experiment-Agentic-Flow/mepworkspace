import { TestBed } from '@angular/core/testing';

import { AccessGuard } from './access.guard';
import { EMPTY, Observable, of } from 'rxjs';
import { Router, UrlTree } from '@angular/router';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TermsOfServiceFacade } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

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
      get sessionAcquired$() {
        return EMPTY;
      },
      logout: () => {},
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

    spyOnProperty(customerFacade, 'customerSelected$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'licenseCheckedOut$').and.returnValue(of(true));
    spyOnProperty(authfacade, 'sessionAcquired$').and.returnValue(of(true));
    spyOnProperty(appSettingsFacade, 'isValidRegion$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'flagsByGroupLoaded$').and.returnValue(of(true));
    spyOnProperty(termsFacade, 'isTermsAccepted$').and.returnValue(of(true));

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);
    const emits = [];
    (accessGuard.canActivate() as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });

  it('should navigate to customers route when there is no customer selected', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const licenseFacade = TestBed.inject(LicenseFacade);
    const termsFacade = TestBed.inject(TermsOfServiceFacade);
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    const authfacade = TestBed.inject(MepAuthenticateFacade);

    spyOnProperty(customerFacade, 'customerSelected$').and.returnValue(of(false));
    spyOnProperty(licenseFacade, 'licenseCheckedOut$').and.returnValue(of(true));
    spyOnProperty(authfacade, 'sessionAcquired$').and.returnValue(of(true));
    spyOnProperty(appSettingsFacade, 'isValidRegion$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'flagsByGroupLoaded$').and.returnValue(of(true));
    spyOnProperty(termsFacade, 'isTermsAccepted$').and.returnValue(of(true));

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const customerUrl = new UrlTree();
    const spyOnBuildTree = spyOn(accessGuard, 'buildTree').and.returnValue(of(customerUrl));

    const emits = [];
    (accessGuard.canActivate() as Observable<boolean>).subscribe((result) => emits.push(result));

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

    spyOnProperty(customerFacade, 'customerSelected$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'licenseCheckedOut$').and.returnValue(of(true));
    spyOnProperty(authfacade, 'sessionAcquired$').and.returnValue(of(true));
    spyOnProperty(appSettingsFacade, 'isValidRegion$').and.returnValue(of(false));
    spyOnProperty(licenseFacade, 'flagsByGroupLoaded$').and.returnValue(of(true));
    spyOnProperty(termsFacade, 'isTermsAccepted$').and.returnValue(of(true));

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const regionUrl = new UrlTree();
    const spyOnBuildTree = spyOn(accessGuard, 'buildTree').and.returnValue(of(regionUrl));

    const emits = [];
    (accessGuard.canActivate() as Observable<boolean>).subscribe((result) => emits.push(result));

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

    spyOnProperty(customerFacade, 'customerSelected$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'licenseCheckedOut$').and.returnValue(of(false));
    spyOnProperty(authfacade, 'sessionAcquired$').and.returnValue(of(true));
    spyOnProperty(appSettingsFacade, 'isValidRegion$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'flagsByGroupLoaded$').and.returnValue(of(true));
    spyOnProperty(termsFacade, 'isTermsAccepted$').and.returnValue(of(true));

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const apiErrorUrl = new UrlTree();
    const spyOnBuildTree = spyOn(accessGuard, 'buildTree').and.returnValue(of(apiErrorUrl));

    const emits = [];
    (accessGuard.canActivate() as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(apiErrorUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('apiError');
  });

  it('should navigate to apiError route when the session information is not acquired', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const licenseFacade = TestBed.inject(LicenseFacade);
    const termsFacade = TestBed.inject(TermsOfServiceFacade);
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    const authfacade = TestBed.inject(MepAuthenticateFacade);

    spyOnProperty(customerFacade, 'customerSelected$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'licenseCheckedOut$').and.returnValue(of(true));
    spyOnProperty(authfacade, 'sessionAcquired$').and.returnValue(of(false));
    spyOnProperty(appSettingsFacade, 'isValidRegion$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'flagsByGroupLoaded$').and.returnValue(of(true));
    spyOnProperty(termsFacade, 'isTermsAccepted$').and.returnValue(of(true));

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const apiErrorUrl = new UrlTree();
    const spyOnBuildTree = spyOn(accessGuard, 'buildTree').and.returnValue(of(apiErrorUrl));

    const emits = [];
    (accessGuard.canActivate() as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(apiErrorUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('apiError');
  });

  it('should navigate to apiError route when feature flags by group are not acquired', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const licenseFacade = TestBed.inject(LicenseFacade);
    const termsFacade = TestBed.inject(TermsOfServiceFacade);
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    const authfacade = TestBed.inject(MepAuthenticateFacade);

    spyOnProperty(customerFacade, 'customerSelected$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'licenseCheckedOut$').and.returnValue(of(true));
    spyOnProperty(authfacade, 'sessionAcquired$').and.returnValue(of(true));
    spyOnProperty(appSettingsFacade, 'isValidRegion$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'flagsByGroupLoaded$').and.returnValue(of(false));
    spyOnProperty(termsFacade, 'isTermsAccepted$').and.returnValue(of(true));

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const apiErrorUrl = new UrlTree();
    const spyOnBuildTree = spyOn(accessGuard, 'buildTree').and.returnValue(of(apiErrorUrl));

    const emits = [];
    (accessGuard.canActivate() as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(apiErrorUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('apiError');
  });

  it('should return a UrlTree on buildTree', () => {
    const router: Router = TestBed.inject(Router);
    spyOn(router, 'parseUrl').and.returnValue(new UrlTree());

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);
    const emits = [];
    accessGuard.buildTree('').subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(new UrlTree());
  });

  it('should logout when terms are not accepted', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const licenseFacade = TestBed.inject(LicenseFacade);
    const termsFacade = TestBed.inject(TermsOfServiceFacade);
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    const authfacade = TestBed.inject(MepAuthenticateFacade);

    spyOnProperty(customerFacade, 'customerSelected$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'licenseCheckedOut$').and.returnValue(of(true));
    spyOnProperty(authfacade, 'sessionAcquired$').and.returnValue(of(true));
    spyOnProperty(appSettingsFacade, 'isValidRegion$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'flagsByGroupLoaded$').and.returnValue(of(true));
    spyOnProperty(termsFacade, 'isTermsAccepted$').and.returnValue(of(false));

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const spylogout = spyOn(authfacade, 'logout');

    const emits = [];
    (accessGuard.canActivate() as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toBeFalsy();
    expect(spylogout).toHaveBeenCalled();
  });
});
