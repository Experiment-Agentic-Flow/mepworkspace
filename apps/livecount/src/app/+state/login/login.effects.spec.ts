import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { hot } from 'jasmine-marbles';
import {
  LogoutSuccess,
  MepCredentialService,
  SetToken,
} from '@hcworkspace/shared/mep-authenticate/data-access';

import { routerStub, windowStub } from 'apps/livecount/stubs/angularStubs';
import { mepCredentialServiceStub } from 'apps/livecount/stubs/servicesStubs';

import { LoginEffects } from './login.effects';
import {
  CheckoutLicense,
  ClearCustomerState,
  ClearLicenseState,
  CustomerActionTypes,
  CustomerClaimAdded,
  CustomerFacade,
  CustomerSelected,
  LicenseActionTypes,
  LicenseCheckedOut,
  NewCustomerSelection,
  RequestInitialFeatureFlags,
} from '@hcworkspace/shared/mep-license/data-access';
import { ROUTE_PATHS } from './../../app.constants';
import { EstimatesActionTypes } from '@hcworkspace/hcui/estimates/data-access';
import { doesNotReject } from 'assert';

describe('LoginEffects', () => {
  let actions$: Observable<any>;
  let effects: LoginEffects;

  const customerFacadeStub = <any>{
    sku$ : EMPTY
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LoginEffects,
        { provide: Window, useFactory: () => windowStub },
        { provide: Router, useFactory: () => routerStub },
        { provide: MepCredentialService, useFactory: () => mepCredentialServiceStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(LoginEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  it('should redirect to the log out url on the "MepAuthenticateActionTypes.LOG_OUT_SUCCESS" action', () => {
    windowStub.location.href = 'current_location';

    actions$ = hot('a', { a: new LogoutSuccess(<any>{}) });
    const credentialsServiceStub = TestBed.inject(MepCredentialService);
    spyOnProperty(credentialsServiceStub, 'redirectUrl').and.returnValue('redirect_uri');

    effects.loggedOut$.subscribe(() => {
      expect(windowStub.location.href).toBe(mepCredentialServiceStub.logoutUrl + '?id_token_hint=undefined&post_logout_redirect_uri=redirect_uri');
    });
  });

  it(`should dispatch a ${CustomerActionTypes.ClearCustomerState} and ${LicenseActionTypes.ClearLicenseState} actions after the token has been set`, () => {
    actions$ = hot('a', { a: new SetToken(<any>{}) });

    expect(effects.setToken$).toBeObservable(hot('(ab)', { a: new ClearCustomerState(), b: new ClearLicenseState() }));
  });

  it('should dispatch CustomerSelected on NewCustomerSelection', () => {
    const customer = <any>{ accountId: '1234' };

    actions$ = hot('a', { a: new NewCustomerSelection(customer) });

    expect(effects.customerSelection$).toBeObservable(hot('a', { a: new CustomerSelected(customer) }));
  });

  it(`should navigateto "${ROUTE_PATHS.ESTIMATES}" route on "${LicenseActionTypes.SameCustomerSelection}"`, (done) => {
    actions$ = of({ type: LicenseActionTypes.SameCustomerSelection });

    effects.sameCustomerSelection$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.ESTIMATES);
      done();
    });
  });

  it(`should navigateto "${ROUTE_PATHS.ESTIMATES}" route on "${LicenseActionTypes.InitialFeatureFlagSuccess}"`, (done) => {
    actions$ = of({ type: LicenseActionTypes.InitialFeatureFlagSuccess });

    effects.navigateToEstimates$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.ESTIMATES);
      done();
    });
  });

  it(`should dispatch "${LicenseActionTypes.RequestInitialFeatureFlags}" on "${LicenseActionTypes.LicenseCheckedOut} "`, () => {
    actions$ = hot('a', { a: new LicenseCheckedOut(<any>{}) });
    expect(effects.fetchFlags$).toBeObservable(hot('a', { a: new RequestInitialFeatureFlags() }));
  });

  it(`should navigate to "${ROUTE_PATHS.CUSTOMERS}" route on "${CustomerActionTypes.ClearCustomerState}"`, (done) => {
    actions$ = of({ type: CustomerActionTypes.ClearCustomerState });

    effects.clearCustomerState$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.CUSTOMERS);
      done();
    });
  });

  it(`should navigate to "${ROUTE_PATHS.DRAWINGS}" route on "${EstimatesActionTypes.EstimateSelected}"`, (done) => {
    actions$ = of({ type: EstimatesActionTypes.EstimateSelected });

    effects.navigateFromEstimateSelectedToDrawings$.subscribe(() => {
      expect(routerStub.navigate).toHaveBeenCalledWith([ROUTE_PATHS.DRAWINGS], { state: { waitForResolver: false } });
      done();
    });
  });

  function expectNavigatedTo(path: string) {
    expect(routerStub.navigate).toHaveBeenCalledWith([path]);
  }
});
