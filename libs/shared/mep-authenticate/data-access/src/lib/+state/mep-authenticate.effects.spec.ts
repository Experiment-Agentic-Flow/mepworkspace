import { TestBed } from '@angular/core/testing';
import { DataPersistence } from '@nrwl/angular';
import { Observable, of } from 'rxjs';
import { MepAuthenticateEffects } from './mep-authenticate.effects';
import { EffectsModule } from '@ngrx/effects';
import { provideMockStore } from '@ngrx/store/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NxModule } from '@nrwl/angular';
import { provideMockActions } from '@ngrx/effects/testing';
import {
  Logout,
  GetSession,
  NavigateToCustomer,
  Login,
  SetToken,
  LoginIsValid,
  NavigateToEstimate,
  GetSessionError,
} from './mep-authenticate.actions';
import { CookieService } from 'ngx-cookie-service';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { hot } from 'jasmine-marbles';
import { MepAuthenticateFacade } from './mep-authenticate.facade';
import { MepCredentialService } from '../services/mep-credential.service';
import { SessionToken } from '../models/session-token.model';

describe('MepAuthenticateEffects', () => {
  let actions$: Observable<any>;

  const initialState = {
    auth: {
      token: {
        uuid: 'abc',
        email: 'email',
        name: 'name',
      },
    },
    license: {
      license: {
        productSku: 'sku',
      },
    },
    customer: {
      customer: {
        accountId: '123',
        accountName: 'accname',
        sku: 'sku',
      },
    },
    applicationSettings: {
      companySettings: {
        region: 'UK',
        industry: 'Mechanical',
      },
    },
  };

  const aptrinsicStub = <any>{
    aptrinsicIdentify() {},
  };

  beforeEach(() => {
    const mepCredentialServiceStub = <any>{
      logout() {},
      isSessionValid() {},
      loginAuthViaTpass() {},
    };

    const router: Router = <any>{
      navigate() {},
    };

    const mepAuthenticateFacadeStub: MepAuthenticateFacade = <any>{
      validAuthentication$: of(),
      setToken() {},
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, NxModule.forRoot(), EffectsModule.forRoot([]), TranslocoTestingModule],
      providers: [
        MepAuthenticateEffects,
        DataPersistence,
        provideMockStore({ initialState }),
        { provide: Router, useFactory: () => router },
        { provide: MepCredentialService, useFactory: () => mepCredentialServiceStub },
        { provide: CookieService, useValue: {} },
        { provide: AptrinsicService, useFactory: () => aptrinsicStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('authLogout$', () => {
    it('should log out', () => {
      actions$ = of(new Logout('payload'));
      const credServiceStub = TestBed.inject(MepCredentialService);
      const logoutSpy = spyOn(credServiceStub, 'logout').and.callFake(() => of(true));
      const emissions = [];

      const authEffects = TestBed.inject(MepAuthenticateEffects);
      authEffects.authLogout$.subscribe((x) => {
        emissions.push(x);
      });

      expect(logoutSpy).toHaveBeenCalled();
    });
  });

  describe('getSession$', () => {
    it('should get a sessions', () => {
      actions$ = of(new GetSession());
      const credServiceStub = TestBed.inject(MepCredentialService);
      const isSessionValidSpy = spyOn(credServiceStub, 'isSessionValid').and.callFake(() => of(<SessionToken>{}));
      const emissions = [];

      const authEffects = TestBed.inject(MepAuthenticateEffects);
      authEffects.getSession$.subscribe((x) => {
        emissions.push(x);
      });

      expect(isSessionValidSpy).toHaveBeenCalled();
    });

    it('should dispath an appropriate action when throws an error', () => {
      const mepCredentialService = TestBed.inject(MepCredentialService);
      spyOn(mepCredentialService, 'isSessionValid').and.throwError(<any>{});
      const mepAuthenticateEffects = TestBed.inject(MepAuthenticateEffects);

      actions$ = hot('a', { a: new GetSession() });

      expect(mepAuthenticateEffects.getSession$).toBeObservable(hot('a', { a: new GetSessionError(<any>{}) }));
    });
  });

  describe('navigateToCustomer$ (NavigateToCustomer action)', () => {
    it('should navigate to customers page on NavigateToCustomer action', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(MepAuthenticateEffects);

      actions$ = hot('a', { a: new NavigateToCustomer() });

      expect(subject.navigateToCustomer$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['customers']);
    });
  });

  describe('login$ (Login action)', () => {
    it('should dispatch SetToken action when the Login action is dispatched if no valid token is available', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.validAuthentication$ = of(false);

      const credServiceStub = TestBed.inject(MepCredentialService);
      spyOn(credServiceStub, 'loginAuthViaTpass').and.returnValue(of(<SessionToken>{}));

      actions$ = hot('a', { a: new Login(<any>{}, <any>{}) });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.login$).toBeObservable(hot('a', { a: new SetToken(<SessionToken>{}) }));
    });

    it('should dispatch LoginIsValid action when validAuthentication is true', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.validAuthentication$ = of(true);

      actions$ = hot('a', { a: new Login(<any>{}, <any>{}) });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.login$).toBeObservable(hot('a', { a: new LoginIsValid() }));
    });
  });

  describe('loginIsValid$ (LoginIsValid action)', () => {
    it('should dispatch an action to redirect to estimates if the user is authenticated', () => {
      actions$ = hot('a', { a: new LoginIsValid() });
      const subject = TestBed.inject(MepAuthenticateEffects);
      expect(subject.loginIsValid$).toBeObservable(hot('a', { a: new NavigateToEstimate() }));
    });
  });

  describe('navigateToEstimate$ (NavigateToEstimate action)', () => {
    it('should navigate to estimates page on NavigateToEstimate action', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(MepAuthenticateEffects);

      actions$ = hot('a', { a: new NavigateToEstimate() });

      expect(subject.navigateToEstimate$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['estimates']);
    });
  });
});
