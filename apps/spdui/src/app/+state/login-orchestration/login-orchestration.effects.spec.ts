import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { AuthenticatedLogin, MepAuthenticateFacade, SetToken, TokenParserService} from '@hcworkspace/shared-platform-mep-authenticate-data-access';

import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { of } from 'rxjs';

describe('LoginOrchestrationEffects', () => {
  let actions$;

  beforeEach(() => {
    const router: Router = {
      navigate: () => {},
    } as any;

    const aptrinsicServiceStub = {
      aptrinsicIdentify: () => {},
    };

    const tokenParserService = {
      decodeJwtClaims: () => {},
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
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
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a',  { a: new SetToken({token: 'dummyToken'} as any) });

    expect(subject.setToken$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['projects']);
  });

  describe('sendGainSightInfo', () => {
    it(`should setup the Gainsight with customer details from the session token`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of({ uuid: 'uuid', email: 'email', name: 'name' } as any);

      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        given_name: 'test',
        family_name: 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.returnValue(tokenValue);

      actions$ = hot('a', { a: new AuthenticatedLogin(null) });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
          }),
          null
        );
        getTestScheduler().flush();
      });
    });

    it('should setup the Gainsight with customer details from the claim if it is not provided by the token', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of({ uuid: 'uuid', email: 'email', name: 'name' } as any);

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

      actions$ = hot('a', { a: new AuthenticatedLogin(null) });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
          }),
          null
        );
        getTestScheduler().flush();
      });
    });

    it('should setup the Gainsight with default customer details if the session token cannot be decoded', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of({ uuid: 'uuid', email: 'email', name: 'name' } as any);

      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.throwError('error');

      actions$ = hot('a', { a: new AuthenticatedLogin(null) });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'unknown',
            lastName: 'unknown',
            id: 'uuid',
            email: 'email',
          }),
          null
        );
        getTestScheduler().flush();
      });
    });
  });
});
