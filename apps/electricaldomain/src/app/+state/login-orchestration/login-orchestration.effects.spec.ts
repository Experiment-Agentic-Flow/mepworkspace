import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, ActivatedRouteSnapshot, Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import {
  MepAuthenticateFacade,
  SetToken,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';

import { LoginOrchestrationEffects } from './login-orchestration.effects';

describe('LoginOrchestrationEffects', () => {
  let actions$;

  beforeEach(() => {
    const router: Router = {
      navigateByUrl: () => {},
    } as any;

    const tokenParserService = {
      decodeJwtClaims: () => {},
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: MepAuthenticateFacade, useValue: { sessionToken$: of(null) } as any },
        { provide: TokenParserService, useFactory: () => tokenParserService },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParams: { returnUrl: 'xyz' },
            },
          },
        },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  // fit('should redirect to the main page after the token has been set', () => {
  //   const router = TestBed.inject(Router);
  //   const activatedRoute = TestBed.inject(ActivatedRoute);
  //   const routerSpy = spyOn(router, 'navigateByUrl');
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  //   console.log(activatedRoute.snapshot.queryParams['returnUrl'])
  //   actions$ = hot('a',  { a: new SetToken({token: 'dummyToken'} as any) });

  //   expect(subject.setToken$).toBeObservable(actions$);
  //   expect(routerSpy).toHaveBeenCalledWith('xyz');
  // });
});
