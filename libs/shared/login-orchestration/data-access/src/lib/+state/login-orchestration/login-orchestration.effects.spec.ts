import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { hot, getTestScheduler } from 'jasmine-marbles';
import * as CustomerActions from '@hcworkspace/shared/mep-license-v3/data-access';
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';

import {
  LogoutSuccess,
  MepAuthenticateFacade,
  MepCredentialService,
  SetToken,
} from '@hcworkspace/shared/mep-authenticate/data-access';

import { LoginOrchestrationEffects } from './login-orchestration.effects';
import * as LoginOrchestrationActions from './login-orchestration.actions';
import { Customer, LicenseType } from '@hcworkspace/shared/mep-license-v3/model';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
    };

    const mepCredentialService = {
      get logoutUrl() {
        return '';
      },
      get redirectUrl() {
        return '';
      },
      loginAuthViaTpass() {},
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: MepCredentialService, useFactory: () => mepCredentialService },
        { provide: MepAuthenticateFacade, useValue: <any>{} },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);

    expect(effects).toBeTruthy();
  });

  describe('Redirects', () => {
    it('should redirect to the logout page when LogoutSuccess action is dispatched', (done) => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isAuthenticated$ = of(false);

      const credentialsServiceStub = TestBed.inject(MepCredentialService);
      spyOnProperty(credentialsServiceStub, 'logoutUrl').and.returnValue('logout-url');
      spyOnProperty(credentialsServiceStub, 'redirectUrl').and.returnValue('redirect_uri');

      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: new LogoutSuccess(<any>{}) });

      subject.loggedOut$.subscribe(() => {
        expect(routerSpy).toHaveBeenCalledWith([
          'externalRedirect',
          { externalUrl: 'logout-url?id_token_hint=undefined&post_logout_redirect_uri=redirect_uri' },
        ]);
        done();
      });
      getTestScheduler().flush();
    });
  });

  it('should dispatch a ClearCustomerState and ClearLicenseState action after the token has been set', () => {
    actions$ = hot('a', { a: new SetToken(<any>{}) });
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    expect(subject.setToken$).toBeObservable(
      hot('(ab)', { a: CustomerActions.ClearCustomerState(), b: CustomerActions.ClearLicenseState() })
    );
  });

  it('should dispatch a NavigateToCustomer action after the customer state has been cleared', () => {
    actions$ = hot('a', { a: CustomerActions.ClearCustomerState() });
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    expect(subject.clearCustomerState$).toBeObservable(
      hot('a', { a: LoginOrchestrationActions.navigateToCustomers() })
    );
  });

  describe('navigateToCustomer$', () => {
    it('should navigate to customers page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LoginOrchestrationActions.navigateToCustomers() });

      expect(subject.navigateToCustomers$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['customers']);
    });
  });

  it('should redirect to eula page on TermsActions.userNeedToAcceptTerms action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.userNeedsToAcceptTerms });

    expect(subject.navigateEulaPage$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['eula']);
  });
});
