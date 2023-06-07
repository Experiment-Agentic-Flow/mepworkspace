import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { AuthenticatedLogin, MepAuthenticateFacade, SetToken, TokenParserService} from '@hcworkspace/shared-platform-mep-authenticate-data-access';

import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { of } from 'rxjs';

describe('LoginOrchestrationEffects', () => {
  let actions$;

  beforeEach(() => {
    const router: Router = {
      navigate: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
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
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a',  { a: new SetToken({token: 'dummyToken'} as any) });

    expect(subject.setToken$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['']);
  });
});
