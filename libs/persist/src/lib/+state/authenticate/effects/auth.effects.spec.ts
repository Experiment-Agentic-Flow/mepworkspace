import { TestBed } from '@angular/core/testing';
import { DataPersistence } from '@nrwl/angular';
import { Observable, of } from 'rxjs';
import { AuthEffects } from './auth.effects';
import { EffectsModule } from '@ngrx/effects';
import { provideMockStore } from '@ngrx/store/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NxModule } from '@nrwl/angular';
import { provideMockActions } from '@ngrx/effects/testing';
import {
  Logout,
  GetSession,
  SendGainsightInfo,
  NavigateToCustomer,
  Login,
  SetToken,
  LoginIsValid,
  NavigateToEstimate
} from '../actions/actions';
import { CookieService } from 'ngx-cookie-service';
import { LicenseFacade } from '../../license/license.facade';
import { MepCredentialService } from '@hcworkspace/mepauthenticate';
import { SessionToken } from '@hcworkspace/data-models/estimate-models';
import { GainsightUser, GainsightAccount, AptrinsicService } from '@hcworkspace/gainsight';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { hot } from 'jasmine-marbles';
import { AuthFacade } from '../auth.facade';

describe('Auth Effects', () => {
  let actions$: Observable<any>;

  const initialState = {
    auth: {
      token: {
        uuid: 'abc',
        email: 'email',
        name: 'name'
      }
    },
    license: {
      license: {
        productSku: 'sku'
      }
    },
    customer: {
      customer: {
        accountId: '123',
        accountName: 'accname',
        sku: 'sku'
      }
    },
    applicationSettings: {
      companySettings: {
        region: 'UK',
        industry: 'Mechanical'
      }
    }
  };

  const aptrinsicStub = <any>{
    aptrinsicIdentify(u, a) { }
  };

  beforeEach(() => {
    const credentialService = <any>{
      logout(uuid: string) { },
      isSessionValid(token) { },
      loginAuthViaTpass() { }
    };

    const router: Router = <any>{
      navigate() { }
    };

    const authFacade: AuthFacade = <any>{
      validAuthentication$: of(),
      setToken() { }
    };

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        NxModule.forRoot(),
        EffectsModule.forRoot([]),
        TranslocoTestingModule
      ],
      providers: [
        AuthEffects,
        DataPersistence,
        provideMockStore({ initialState }),
        { provide: Router, useFactory: () => router },
        { provide: MepCredentialService, useFactory: () => credentialService },
        { provide: CookieService, useValue: {} },
        { provide: LicenseFacade, useValue: {} },
        { provide: AptrinsicService, useFactory: () => aptrinsicStub },
        { provide: AuthFacade, useFactory: () => authFacade },
        provideMockActions(() => actions$)
      ]
    });
  });

  describe('authLogout$ (AuthActionTypes.LOG_OUT action)', () => {
    it('should log out', () => {
      actions$ = of(new Logout('payload'));
      const credServiceStub = TestBed.inject(MepCredentialService);
      const logoutSpy = spyOn(credServiceStub, 'logout').and.callFake(() => of(true));
      const emissions = [];

      const authEffects = TestBed.inject(AuthEffects);
      authEffects.authLogout$.subscribe(x => {
        emissions.push(x);
      });

      expect(logoutSpy).toHaveBeenCalled();
    });
  });

  describe('getSession$ (AuthActionTypes.GetSession action)', () => {
    it('should get a sessions', () => {
      actions$ = of(new GetSession());
      const credServiceStub = TestBed.inject(MepCredentialService);
      const isSessionValidSpy = spyOn(credServiceStub, 'isSessionValid').and.callFake(() => of(<SessionToken>{}));
      const emissions = [];

      const authEffects = TestBed.inject(AuthEffects);
      authEffects.getSession$.subscribe(x => {
        emissions.push(x);
      });

      expect(isSessionValidSpy).toHaveBeenCalled();
    });
  });

  describe('gainSight$ (AuthActionTypes.SendGainsightInfo action)', () => {
    it('should call gainsight', () => {
      actions$ = of(new SendGainsightInfo());
      spyOn(aptrinsicStub, 'aptrinsicIdentify').and.callFake((u, a) => { });

      const userFields = new GainsightUser();
      userFields.id = 'abc';
      userFields.email = 'email';
      userFields.lastName = 'name';
      userFields.subscriptionId = 'sku';
      userFields.RegionNameCustom = 'UK';
      userFields.IndustrySettingCustom = 'Mechanical';
      userFields.BrowserLanguage = 'en-GB';

      const accountFields = new GainsightAccount();
      accountFields.id = '123';
      accountFields.name = 'accname';
      accountFields.Program = 'sku';

      const authEffects = TestBed.inject(AuthEffects);
      spyOn(authEffects, '_getBrowserCultureLang').and.returnValue('en-GB');
      authEffects.gainSight$.subscribe();

      expect(aptrinsicStub.aptrinsicIdentify).toHaveBeenCalledWith(userFields, accountFields);
    });
  });

  describe('navigateToCustomer$ (NavigateToCustomer action)', () => {
    it('should navigate to customers page on NavigateToCustomer action', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject: AuthEffects = TestBed.inject(AuthEffects);

      actions$ = hot('a', { a: new NavigateToCustomer() });

      expect(subject.navigateToCustomer$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['customers']);
    });
  });

  describe('login$ (Login action)', () => {
    it('should dispatch SetToken action when the Login action is dispatched if no valid token is available', () => {
      const authFacade: AuthFacade = TestBed.inject(AuthFacade);
      authFacade.validAuthentication$ = of(false);

      const credServiceStub = TestBed.inject(MepCredentialService);
      spyOn(credServiceStub, 'loginAuthViaTpass').and.returnValue(of(<SessionToken>{}));

      actions$ = hot('a', { a: new Login(<any>{}, <any>{}) });

      const subject: AuthEffects = TestBed.inject(AuthEffects);

      expect(subject.login$).toBeObservable(hot('a', { a: new SetToken(<SessionToken>{}) }));
    });

    it('should dispatch LoginIsValid action when validAuthentication is true', () => {
      const authFacade: AuthFacade = TestBed.inject(AuthFacade);
      authFacade.validAuthentication$ = of(true);

      actions$ = hot('a', { a: new Login(<any>{}, <any>{}) });

      const subject: AuthEffects = TestBed.inject(AuthEffects);

      expect(subject.login$).toBeObservable(hot('a', { a: new LoginIsValid() }));
    });
  });

  describe('loginIsValid$ (LoginIsValid action)', () => {
    it('should dispatch an action to redirect to estimates if the user is authenticated', () => {
      actions$ = hot('a', { a: new LoginIsValid() });
      const subject: AuthEffects = TestBed.inject(AuthEffects);
      expect(subject.loginIsValid$).toBeObservable(hot('a', { a: new NavigateToEstimate() }));
    });
  });

  describe('navigateToEstimate$ (NavigateToEstimate action)', () => {
    it('should navigate to estimates page on NavigateToEstimate action', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject: AuthEffects = TestBed.inject(AuthEffects);

      actions$ = hot('a', { a: new NavigateToEstimate() });

      expect(subject.navigateToEstimate$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['estimates']);
    });
  });
});
