import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import {
  MepAuthenticateFacade,
  SetToken,
  TokenParserService
} from '@hcworkspace/shared/mep-authenticate/data-access';
import * as CustomerActions from '@hcworkspace/shared/mep-license-v3/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { EMPTY, Observable, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import * as LoginOrchestrationActions from './login-orchestration.actions';
import { LoginOrchestrationEffects } from './login-orchestration.effects';



describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = {
      navigate: () => { },
    } as any;

    const aptrinsicServiceStub = {
      aptrinsicIdentify() {},
    };
	const stateServiceStub = {
      get applicationSettings$() {
        return of();
      },
      get customer$() {
        return of();
      },

      get license$() {
        return of();
      },

    } as any;;

	 const tokenParserService = {
      decodeJwtClaims() {},
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: TokenParserService, useFactory: () => tokenParserService },
        { provide: StateService, useFactory: () => stateServiceStub },
		     { provide: MepAuthenticateFacade, useValue: <any>{} },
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

  describe('sendGainSightInfo', () => {
    it('should setup the gain sight with customer details and set the first name and last name with values from the token', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });

      const customer = { id: 'accountId', name: 'accountName', sku: 'sku' } as any;
      const stateService: StateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'customer$').and.returnValue(of(customer));
      spyOnProperty(stateService, 'applicationSettings$').and.returnValue(of(<any>{ region: 'region', industry: 'industry' }));
      spyOnProperty(stateService, 'license$').and.returnValue(of(<any>{ productSku: 'productSku'}));

      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        given_name: 'test',
        family_name: 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.returnValue(tokenValue);

      actions$ = hot('a', { a: LoginOrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
            RegionNameCustom: 'region',
            IndustrySettingCustom: 'industry',
            BrowserLanguage: getBrowserCultureLang(),
          }),
          jasmine.objectContaining({
            id: 'accountId',
            name: 'accountName',
            Program: 'sku',
          })
        );
        getTestScheduler().flush();
      });
    });

    it('should setup the gain sight with customer details and set the first name and last name with values from the token claims', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });

      const customer = { id: 'accountId', name: 'accountName', sku: 'sku' } as any;
      const stateService: StateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'customer$').and.returnValue(of(customer));
      spyOnProperty(stateService, 'applicationSettings$').and.returnValue(of(<any>{ region: 'region', industry: 'industry' }));
      spyOnProperty(stateService, 'license$').and.returnValue(of(null));

      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        family_name: null,
        given_name: null,
        'http://wso2.org/claims/firstname': 'test',
        'http://wso2.org/claims/lastname': 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.returnValue(tokenValue);

      actions$ = hot('a', { a: LoginOrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
            RegionNameCustom: 'region',
            IndustrySettingCustom: 'industry',
            BrowserLanguage: getBrowserCultureLang(),
          }),
          jasmine.objectContaining({
            id: 'accountId',
            name: 'accountName',
            Program: 'sku',
          })
        );
        getTestScheduler().flush();
      });
    });

    it('should setup the gain sight with customer details and set the first name and last name to unknown', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });

      const customer = { id: 'accountId', name: 'accountName', sku: 'sku' } as any;
      const stateService: StateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'customer$').and.returnValue(of(customer));
      spyOnProperty(stateService, 'applicationSettings$').and.returnValue(of(<any>{ region: 'region', industry: 'industry' }));
      spyOnProperty(stateService, 'license$').and.returnValue(of(<any>{ sku: 'productSku'}));

      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.throwError('error');

      actions$ = hot('a', { a: LoginOrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'unknown',
            lastName: 'unknown',
            id: 'uuid',
            email: 'email',
            RegionNameCustom: 'region',
            IndustrySettingCustom: 'industry',
            BrowserLanguage: getBrowserCultureLang(),
          }),
          jasmine.objectContaining({
            id: 'accountId',
            name: 'accountName',
            Program: 'sku',
          })
        );
        getTestScheduler().flush();
      });
    });
  });

});
