import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { hot } from 'jasmine-marbles';

import * as LicenseActionTypes from '@hcworkspace/shared/mep-license-v3/data-access';
import { CustomerSelected, CheckoutLicense, CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Customer, LicenseType } from '@hcworkspace/shared/mep-license-v3/model';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { GetSession, SessionAcquired } from '@hcworkspace/shared/mep-authenticate/data-access';

import { LoginOrchestrationEffects } from './login-orchestration.effects';
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = <any>{
      navigate() { },
    };
    const customerFacadeStub = <any>{
      get customer$() {
        return of();
      },
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  describe('sameCustomerSelection$', () => {
    it('should navigate to welcome page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActionTypes.SameCustomerSelection() });

      expect(subject.sameCustomerSelection$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['welcome']);
    });
  });

  it('should dispatch CheckoutLicense on userHasAcceptedTerms action', () => {
    const customer = <any>{ id: '1234' };
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.userHasAcceptedTerms() });

    expect(subject.checkoutLicense$).toBeObservable(hot('a', { a: CheckoutLicense({ customerId: customer.id }) }));
  });

  it('should dispatch CustomerSelected on NewCustomerSelection action', () => {
    const customer: Customer = <any>{
      id: '123',
      name: 'foo',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
    };
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActionTypes.NewCustomerSelection({ customer: customer }) });

    expect(subject.customerSelection$).toBeObservable(
      hot('a', { a: LicenseActionTypes.CustomerSelected({ customer: customer }) })
    );
  });

  it('should dispatch clearApplicationSettings on CheckoutLicenseSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActionTypes.CheckoutLicenseSuccess(<any>{}) });

    expect(subject.clearApplicationSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
    );
  });

  it('should dispatch GetSession on clearApplicationSettings action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() });

    expect(subject.checkSessionAcquired$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should dispatch loadApplicationSettings on SessionAcquired action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: new SessionAcquired() });
    expect(subject.loadSettings$).toBeObservable(
      hot('(a)', {
        a: ApplicationSettingsActionTypes.loadApplicationSettings(),
      })
    );
  });

  it('should redirect to region page on selectRegionForApplicationSettings action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: ApplicationSettingsActionTypes.selectRegionForApplicationSettings() });

    expect(subject.selectRegion$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['region']);
  });

  it('should dispatch  updateApplicationSettingsLoading  on loadApplicationSettingsSuccess action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    const payload = 'UK';
    actions$ = hot('a', { a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess(<any>{ region: payload }) });

    expect(subject.fetchFlagsByRegion$).toBeObservable(
      hot('(a)', {
        a: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
      })
    );
    expect(routerSpy).toHaveBeenCalledWith(['welcome']);
  });

  it('should dispatch getAcceptanceTermsStatus on CustomerSelected action', () => {
    const customer = <any>{ id: '1234',sku:"sku22" };
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerSelected(customer) });

    expect(subject.getAcceptanceTermsStatus$).toBeObservable(hot('a', { a: TermsActions.getAcceptanceTermsStatus('sku22') }));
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
