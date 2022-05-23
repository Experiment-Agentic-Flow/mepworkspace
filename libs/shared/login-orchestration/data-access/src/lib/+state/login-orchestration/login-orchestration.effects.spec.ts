import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  SetToken
} from '@hcworkspace/shared/mep-authenticate/data-access';
import * as CustomerActions from '@hcworkspace/shared/mep-license-v3/data-access';
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';
import * as LoginOrchestrationActions from './login-orchestration.actions';
import { LoginOrchestrationEffects } from './login-orchestration.effects';



describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = {
      navigate: () => { },
    } as any;

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);

    expect(effects).toBeTruthy();
  });

  it('should dispatch a ClearCustomerState and ClearLicenseState action after the token has been set', () => {
    actions$ = hot('a', { a: new SetToken({} as any) });
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    expect(subject.setToken$).toBeObservable(hot('(ab)', { a: CustomerActions.ClearCustomerState(), b: CustomerActions.clearLicenseState() }));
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
