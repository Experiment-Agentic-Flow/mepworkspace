import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { hot } from 'jasmine-marbles';
import { MepAuthenticateActionTypes, MepCredentialService } from '@hcworkspace/shared/mep-authenticate/data-access';

import { routerStub, windowStub } from 'apps/livecount/stubs/angularStubs';
import { mepCredentialServiceStub } from 'apps/livecount/stubs/servicesStubs';

import { LoginEffects } from './login.effects';
import { CustomerSelected, LicenseActionTypes, NewCustomerSelection } from '@hcworkspace/hcui/mep-license/data-access';
import { ROUTE_PATHS } from './../../app.constants';

describe('LoginEffects', () => {
  let actions$: Observable<any>;
  let effects: LoginEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LoginEffects,
        { provide: Window, useFactory: () => windowStub },
        { provide: Router, useFactory: () => routerStub },
        { provide: MepCredentialService, useFactory: () => mepCredentialServiceStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(LoginEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  [{ type: MepAuthenticateActionTypes.LoginIsValid }, { type: MepAuthenticateActionTypes.SetToken }].forEach(
    (testCase) => {
      it(`should navigate to ${ROUTE_PATHS.CUSTOMERS} on the "${testCase.type}" action`, (done) => {
        actions$ = of(testCase);

        effects.redirectToHomePage$.subscribe(() => {
          expectNavigatedTo(ROUTE_PATHS.CUSTOMERS);
          done();
        });
      });
    }
  );

  it('should redirect to the log out url on the "MepAuthenticateActionTypes.LOG_OUT_SUCCESS" action', (done) => {
    actions$ = of({ type: MepAuthenticateActionTypes.LOG_OUT_SUCCESS });

    windowStub.location.href = 'current_location';

    effects.loggedOut$.subscribe(() => {
      expect(windowStub.location.href).toBe(mepCredentialServiceStub.logoutUrl);
      done();
    });
  });

  it('should dispatch CustomerSelected on NewCustomerSelection', () => {
    const customer = <any>{ accountId: '1234' };

    actions$ = hot('a', { a: new NewCustomerSelection(customer) });

    expect(effects.customerSelection$).toBeObservable(hot('a', { a: new CustomerSelected(customer) }));
  });

  it(`should navigate to default on "${LicenseActionTypes.SameCustomerSelection}"`, (done) => {
    actions$ = of({ type: LicenseActionTypes.SameCustomerSelection });

    effects.sameCustomerSelection$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.ESTIMATES);
      done();
    });
  });

  it(`should navigate to default on "${LicenseActionTypes.CustomerClaimAdded}"`, (done) => {
    actions$ = of({ type: LicenseActionTypes.CustomerClaimAdded });

    effects.customerClaimAdded$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.ESTIMATES);
      done();
    });
  });

  function expectNavigatedTo(path: string) {
    expect(routerStub.navigate).toHaveBeenCalledWith([path]);
  }
});
