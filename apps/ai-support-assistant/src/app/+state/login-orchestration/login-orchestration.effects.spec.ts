import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { ObservableWithSubscriptions } from 'jest-marbles/typings';
import {
  AuthenticatedLogin,
  MepAuthenticateFacade,
  SetToken,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';

import { LoginOrchestrationEffects } from './login-orchestration.effects';

describe('LoginOrchestrationEffects', () => {
  let actions$;

  beforeEach(() => {
    const router: Router = {
      navigate: () => {},
    } as any;


    const tokenParserService = {
      decodeJwtClaims: () => {},
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: TokenParserService, useFactory: () => tokenParserService },
        { provide: MepAuthenticateFacade, useValue: {} as any },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  it('should redirect to the main page after the token has been set', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SetToken({ token: 'dummyToken' } as any) });
    
    expect(subject.setToken$).toSatisfyOnFlush(() => {
      expect(subject.setToken$).toBeObservable(actions$ as ObservableWithSubscriptions);
      expect(routerSpy).toHaveBeenCalledWith(['']);
    });
  });
});
