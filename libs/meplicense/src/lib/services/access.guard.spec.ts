import { TestBed } from '@angular/core/testing';

import { AccessGuard } from './access.guard';
import { MepLicenseApi } from '../publicapi/mep-license-api.service';
import { EMPTY, Observable, of } from 'rxjs';
import { Router, UrlTree } from '@angular/router';

describe('AccessGuard', () => {
  beforeEach(() => {
    const mepLicenseApiStub: MepLicenseApi = <any>{
      get customerSelected$() {
        return EMPTY;
      },
      get licenseCheckedOut$() {
        return EMPTY;
      },
      get sessionAcquired$() {
        return EMPTY;
      },
      get isValidRegion$() {
        return EMPTY;
      },
      get flagsByGroupLoaded$() {
        return EMPTY;
      },
      get isTermsAccepted$() {
        return EMPTY;
      },
      logout() {}
    };

    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      }
    };

    TestBed.configureTestingModule({
      providers: [
        AccessGuard,
        { provide: MepLicenseApi, useFactory: () => mepLicenseApiStub },
        { provide: Router, useFactory: () => routerStub }
      ]
    });
  });

  it('should activate route when the information about the user and selected customer is acquired', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
    spyOnProperty(mepLicenseApi, 'customerSelected$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'licenseCheckedOut$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'sessionAcquired$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'isValidRegion$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'flagsByGroupLoaded$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'isTermsAccepted$').and.returnValue(of(true));

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);
    const emits = [];
    (accessGuard.canActivate() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });

  it('should navigate to customers route when there is no customer selected', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
    spyOnProperty(mepLicenseApi, 'customerSelected$').and.returnValue(of(false));
    spyOnProperty(mepLicenseApi, 'licenseCheckedOut$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'sessionAcquired$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'isValidRegion$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'flagsByGroupLoaded$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'isTermsAccepted$').and.returnValue(of(true));

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const customerUrl = new UrlTree();
    const spyOnBuildTree = spyOn(accessGuard, 'buildTree').and.returnValue(of(customerUrl));

    const emits = [];
    (accessGuard.canActivate() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(customerUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('customers');
  });

  it('should navigate to region route when there is no region for selected customer', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
    spyOnProperty(mepLicenseApi, 'customerSelected$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'licenseCheckedOut$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'sessionAcquired$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'isValidRegion$').and.returnValue(of(false));
    spyOnProperty(mepLicenseApi, 'flagsByGroupLoaded$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'isTermsAccepted$').and.returnValue(of(true));

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const regionUrl = new UrlTree();
    const spyOnBuildTree = spyOn(accessGuard, 'buildTree').and.returnValue(of(regionUrl));

    const emits = [];
    (accessGuard.canActivate() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(regionUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('region');
  });

  it('should navigate to apiError route when the licensing information is not acquired', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
    spyOnProperty(mepLicenseApi, 'customerSelected$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'licenseCheckedOut$').and.returnValue(of(false));
    spyOnProperty(mepLicenseApi, 'sessionAcquired$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'isValidRegion$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'flagsByGroupLoaded$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'isTermsAccepted$').and.returnValue(of(true));

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const apiErrorUrl = new UrlTree();
    const spyOnBuildTree = spyOn(accessGuard, 'buildTree').and.returnValue(of(apiErrorUrl));

    const emits = [];
    (accessGuard.canActivate() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(apiErrorUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('apiError');
  });

  it('should navigate to apiError route when the session information is not acquired', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
    spyOnProperty(mepLicenseApi, 'customerSelected$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'licenseCheckedOut$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'sessionAcquired$').and.returnValue(of(false));
    spyOnProperty(mepLicenseApi, 'isValidRegion$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'flagsByGroupLoaded$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'isTermsAccepted$').and.returnValue(of(true));

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const apiErrorUrl = new UrlTree();
    const spyOnBuildTree = spyOn(accessGuard, 'buildTree').and.returnValue(of(apiErrorUrl));

    const emits = [];
    (accessGuard.canActivate() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(apiErrorUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('apiError');
  });

  it('should navigate to apiError route when feature flags by group are not acquired', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
    spyOnProperty(mepLicenseApi, 'customerSelected$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'licenseCheckedOut$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'sessionAcquired$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'isValidRegion$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'flagsByGroupLoaded$').and.returnValue(of(false));
    spyOnProperty(mepLicenseApi, 'isTermsAccepted$').and.returnValue(of(true));

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const apiErrorUrl = new UrlTree();
    const spyOnBuildTree = spyOn(accessGuard, 'buildTree').and.returnValue(of(apiErrorUrl));

    const emits = [];
    (accessGuard.canActivate() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(apiErrorUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('apiError');
  });

  it('should return a UrlTree on buildTree', () => {
    const router: Router = TestBed.inject(Router);
    spyOn(router, 'parseUrl').and.returnValue(new UrlTree());

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);
    const emits = [];
    accessGuard.buildTree('').subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(new UrlTree());
  });

  it('should logout when terms are not accepted', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
    spyOnProperty(mepLicenseApi, 'customerSelected$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'licenseCheckedOut$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'sessionAcquired$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'isValidRegion$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'flagsByGroupLoaded$').and.returnValue(of(true));
    spyOnProperty(mepLicenseApi, 'isTermsAccepted$').and.returnValue(of(false));

    const accessGuard: AccessGuard = TestBed.inject(AccessGuard);

    const spylogout = spyOn(mepLicenseApi, 'logout');

    const emits = [];
    (accessGuard.canActivate() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toBeFalsy();
    expect(spylogout).toHaveBeenCalled();
  });
});
