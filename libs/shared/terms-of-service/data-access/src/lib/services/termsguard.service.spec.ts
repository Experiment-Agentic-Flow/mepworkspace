import { Observable } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { TermsGuardService } from './termsguard.service';
import { TermsOfServiceFacade } from '../+state/terms-of-service.facade';
import { Router, UrlTree } from '@angular/router';
import { EMPTY, of } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { StateService } from '../application-services/state.service';

describe('TermsGuardService', () => {
  beforeEach(() => {
    const cookieStub = {
      get() {
        return null;
      }
    };

    const routerStub: Router = <any>{
      parseUrl: () => {},
    };

    const termsOfServiceFacadeStub: TermsOfServiceFacade = <any>{
      getTermsOfService() {},
      featureTerms$: EMPTY,
      logout() {},
      acceptTermsOfService() {},
      termsOfService$: EMPTY,
      isTermsAccepted$: EMPTY
    };

    const stateServiceStub = <any>{
      logout() {},
      featureTerms$: EMPTY,
      sku$: EMPTY,
      validAuthentication$: EMPTY
    };

    TestBed.configureTestingModule({
      providers: [
        TermsGuardService,
        { provide: CookieService, useFactory: () => cookieStub },
        { provide: Router, useFactory: () => routerStub },
        { provide: TermsOfServiceFacade, useFactory: () => termsOfServiceFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    });
  });

  it('should activate the route when featureTerms$ and isTermsAccepted$ returns true', () => {
    const termsOfServiceFacade: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    termsOfServiceFacade.isTermsAccepted$ = of(true);

    const stateService: StateService = TestBed.inject(StateService);
    stateService.validAuthentication$ = of(true);
    stateService.featureTerms$ = of(true);

    const termsGuard: TermsGuardService = TestBed.inject(TermsGuardService);
    const emits = [];
    (termsGuard.canActivate() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });

  it('should redirect to apiError page when featureTerms$ returns true and isTermsAccepted$ returns false', () => {
    const termsOfServiceFacade: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    termsOfServiceFacade.isTermsAccepted$ = of(false);

    const stateService: StateService = TestBed.inject(StateService);
    stateService.validAuthentication$ = of(true);
    stateService.featureTerms$ = of(true);

    const termsGuard: TermsGuardService = TestBed.inject(TermsGuardService);
    const apiErrorUrl = new UrlTree();
    const spyOnBuildTree = spyOn(termsGuard, 'buildTree').and.returnValue(of(apiErrorUrl));

    const emits = [];
    (termsGuard.canActivate() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(apiErrorUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('apiError');
  });

  it('should activate the route when validAuthentication$ returns true and eula cookie is set', () => {
    const termsOfServiceFacade: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    termsOfServiceFacade.isTermsAccepted$ = of(false);

    const stateService: StateService = TestBed.inject(StateService);
    stateService.validAuthentication$ = of(true);
    stateService.featureTerms$ = of(false);

    const cookieService = TestBed.inject(CookieService);
    spyOn(cookieService, 'get').and.returnValue('yes');

    const termsGuard: TermsGuardService = TestBed.inject(TermsGuardService);
    const emits = [];
    (termsGuard.canActivate() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });

  it('should redirect to eula page and return false when the eula cookie is not set', () => {
    const termsOfServiceFacade: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    termsOfServiceFacade.isTermsAccepted$ = of(false);

    const stateService: StateService = TestBed.inject(StateService);
    stateService.validAuthentication$ = of(true);
    stateService.featureTerms$ = of(false);

    const cookieService = TestBed.inject(CookieService);
    spyOn(cookieService, 'get').and.returnValue('no');

    const termsGuard: TermsGuardService = TestBed.inject(TermsGuardService);
    const eulaUrl = new UrlTree();
    const spyOnBuildTree = spyOn(termsGuard, 'buildTree').and.returnValue(of(eulaUrl));

    const emits = [];
    (termsGuard.canActivate() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(eulaUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('eula');
  });

  it('should redirect to login page when the validAuthentication$ returns false', () => {
    const termsOfServiceFacade: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    termsOfServiceFacade.isTermsAccepted$ = of(false);

    const stateService: StateService = TestBed.inject(StateService);
    stateService.validAuthentication$ = of(false);
    stateService.featureTerms$ = of(false);

    const termsGuard: TermsGuardService = TestBed.inject(TermsGuardService);
    const loginUrl = new UrlTree();
    const spyOnBuildTree = spyOn(termsGuard, 'buildTree').and.returnValue(of(loginUrl));

    const emits = [];
    (termsGuard.canActivate() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(loginUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('login');
  });

  it('should return a UrlTree on buildTree', () => {
    const router: Router = TestBed.inject(Router);
    spyOn(router, 'parseUrl').and.returnValue(new UrlTree());

    const termsGuard: TermsGuardService = TestBed.inject(TermsGuardService);
    const emits = [];
    termsGuard.buildTree('').subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(new UrlTree());
  });
});
