import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { SetToken} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import {
  GetSession,
  MepAuthenticateFacade,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';

import { LoginOrchestrationEffects } from './login-orchestration.effects';
import * as LoginOrchestrationActions from '@hcworkspace/shared/login-orchestration/data-access';

describe('LoginOrchestrationEffects', () => {
  let actions$;

  beforeEach(() => {
    const router: Router = {
      navigate: () => {},
    } as any;

    const authenticateFacadeStub = {
      logout: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: MepAuthenticateFacade, useFactory: () => authenticateFacadeStub },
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
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a',  { a: new SetToken({token: 'dummyToken'} as any) });

    expect(subject.setToken$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['']);
  });

  it('should dispatch GetSession on clearApplicationSettings action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() });

    expect(subject.checkSessionAcquired$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should dispatch sendGainsightInfo on saveApplicationSettingsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    const payload = {
      region: 'UK',
    };
    actions$ = hot('a', {
      a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
    });

    expect(subject.dispatchGainSight$).toBeObservable(
      hot('(a)', {
        a: LoginOrchestrationActions.sendGainsightInfo(),
      })
    );
  });
});
