import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TermsOfServiceApi } from '@hcworkspace/shared/platform/terms-of-service/api';
import { EMPTY, Observable, of } from 'rxjs';
import { ROUTE_PATHS } from '../../app.constants';
import { AccessGuard } from './access.guard';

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
    };
    const termsOfServiceApi = {
      get isTermsAccepted$() {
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
      parseUrl: () => new UrlTree(),
    } as any;

    TestBed.configureTestingModule({
      providers: [
        AccessGuard,
        { provide: CustomerFacade, useFactory: () => customerFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: TermsOfServiceApi, useFactory: () => termsOfServiceApi },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticationFacade },
        { provide: Router, useFactory: () => routerStub },
      ],
    });
  });

  describe('canActivate', () => {
    it('should activate route when the information about the user and selected customer is acquired', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const termsApi = TestBed.inject(TermsOfServiceApi);
      const authfacade = TestBed.inject(MepAuthenticateFacade);
      const router = TestBed.inject(Router);

      jest.spyOn(customerFacade, 'customerSelected$', 'get').mockReturnValue(of(true));
      jest.spyOn(licenseFacade, 'licenseCheckedOut$', 'get').mockReturnValue(of(true));
      jest.spyOn(authfacade, 'sessionAcquired$', 'get').mockReturnValue(of(true));
      jest.spyOn(termsApi, 'isTermsAccepted$', 'get').mockReturnValue(of(true));
      jest.spyOn(router, 'parseUrl');

      const accessGuard = TestBed.inject(AccessGuard);
      const emits = [];
      (accessGuard.canActivate() as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toBe(true);
      expect(router.parseUrl).not.toHaveBeenCalled();
    });

    it('should navigate to customers route when there is no customer selected', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const termsApi = TestBed.inject(TermsOfServiceApi);
      const authfacade = TestBed.inject(MepAuthenticateFacade);

      jest.spyOn(customerFacade, 'customerSelected$', 'get').mockReturnValue(of(false));
      jest.spyOn(licenseFacade, 'licenseCheckedOut$', 'get').mockReturnValue(of(true));
      jest.spyOn(authfacade, 'sessionAcquired$', 'get').mockReturnValue(of(true));
      jest.spyOn(termsApi, 'isTermsAccepted$', 'get').mockReturnValue(of(true));

      const accessGuard = TestBed.inject(AccessGuard);

      const router = TestBed.inject(Router);
      const urlTree = new UrlTree();
      jest.spyOn(router, 'parseUrl').mockReturnValue(urlTree);

      const emits = [];
      (accessGuard.canActivate() as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toBe(urlTree);
      expect(router.parseUrl).toHaveBeenCalledWith(ROUTE_PATHS.CUSTOMERS);
    });

    it('should navigate to estimates route when customer is selected and session is acquired but terms are not accepted', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const termsApi = TestBed.inject(TermsOfServiceApi);
      const authfacade = TestBed.inject(MepAuthenticateFacade);

      jest.spyOn(customerFacade, 'customerSelected$', 'get').mockReturnValue(of(true));
      jest.spyOn(licenseFacade, 'licenseCheckedOut$', 'get').mockReturnValue(of(true));
      jest.spyOn(authfacade, 'sessionAcquired$', 'get').mockReturnValue(of(true));
      jest.spyOn(termsApi, 'isTermsAccepted$', 'get').mockReturnValue(of(false));

      const router = TestBed.inject(Router);
      const urlTree = new UrlTree();
      jest.spyOn(router, 'parseUrl').mockReturnValue(urlTree);

      const accessGuard = TestBed.inject(AccessGuard);

      const emits = [];
      (accessGuard.canActivate() as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toBe(urlTree);
      expect(router.parseUrl).toHaveBeenCalledWith(ROUTE_PATHS.ESTIMATES);
    });

    it('should navigate to api error route when session is acquired but license is not checked out', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const termsApi = TestBed.inject(TermsOfServiceApi);
      const authfacade = TestBed.inject(MepAuthenticateFacade);

      jest.spyOn(customerFacade, 'customerSelected$', 'get').mockReturnValue(of(true));
      jest.spyOn(licenseFacade, 'licenseCheckedOut$', 'get').mockReturnValue(of(false));
      jest.spyOn(authfacade, 'sessionAcquired$', 'get').mockReturnValue(of(true));
      jest.spyOn(termsApi, 'isTermsAccepted$', 'get').mockReturnValue(of(true));

      const router = TestBed.inject(Router);
      const urlTree = new UrlTree();
      jest.spyOn(router, 'parseUrl').mockReturnValue(urlTree);

      const accessGuard = TestBed.inject(AccessGuard);

      const emits = [];
      (accessGuard.canActivate() as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toBe(urlTree);
      expect(router.parseUrl).toHaveBeenCalledWith(ROUTE_PATHS.API_ERROR);
    });

    it('should navigate to api error route when license is checked out but session is not acquired', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const termsApi = TestBed.inject(TermsOfServiceApi);
      const authfacade = TestBed.inject(MepAuthenticateFacade);

      jest.spyOn(customerFacade, 'customerSelected$', 'get').mockReturnValue(of(true));
      jest.spyOn(licenseFacade, 'licenseCheckedOut$', 'get').mockReturnValue(of(true));
      jest.spyOn(authfacade, 'sessionAcquired$', 'get').mockReturnValue(of(false));
      jest.spyOn(termsApi, 'isTermsAccepted$', 'get').mockReturnValue(of(true));

      const router = TestBed.inject(Router);
      const urlTree = new UrlTree();
      jest.spyOn(router, 'parseUrl').mockReturnValue(urlTree);

      const accessGuard = TestBed.inject(AccessGuard);

      const emits = [];
      (accessGuard.canActivate() as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toBe(urlTree);
      expect(router.parseUrl).toHaveBeenCalledWith(ROUTE_PATHS.API_ERROR);
    });

    it('should call logout and return false when terms are not accepted and session is not acquired', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const termsApi = TestBed.inject(TermsOfServiceApi);
      const authfacade = TestBed.inject(MepAuthenticateFacade);
      const router = TestBed.inject(Router);

      jest.spyOn(customerFacade, 'customerSelected$', 'get').mockReturnValue(of(true));
      jest.spyOn(licenseFacade, 'licenseCheckedOut$', 'get').mockReturnValue(of(true));
      jest.spyOn(authfacade, 'sessionAcquired$', 'get').mockReturnValue(of(false));
      jest.spyOn(termsApi, 'isTermsAccepted$', 'get').mockReturnValue(of(false));

      const logoutSpy = jest.spyOn(authfacade, 'logout');
      jest.spyOn(router, 'parseUrl');

      const accessGuard = TestBed.inject(AccessGuard);

      const emits = [];
      (accessGuard.canActivate() as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toBe(false);
      expect(logoutSpy).toHaveBeenCalledTimes(1);
      expect(router.parseUrl).not.toHaveBeenCalled();
    });
  });
});
