import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { MepAuthenticateActionTypes, MepCredentialService } from '@hcworkspace/shared/mep-authenticate/data-access';

import { routerStub, windowStub } from 'apps/livecount/stubs/angularStubs';
import { mepCredentialServiceStub } from 'apps/livecount/stubs/servicesStubs';

import { LoginEffects } from './login.effects';

describe('LoginEffects', () => {
  let actions$: Observable<any>;
  let effects: LoginEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LoginEffects,
        { provide: Window, useFactory: () => windowStub },
        { provide: Router, useFactory: () => routerStub },
        { provide: MepCredentialService, useFactory: () => mepCredentialServiceStub },
        provideMockActions(() => actions$),
      ]
    });

    effects = TestBed.inject(LoginEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  [
    { type: MepAuthenticateActionTypes.LoginIsValid },
    { type: MepAuthenticateActionTypes.SetToken },
  ].forEach(testCase => {
    it(`expect to navigate to the home page on the "${testCase.type}" action`, (done) => {
      actions$ = of(testCase);

      effects.redirectToHomePage$.subscribe(() => {
        expect(routerStub.navigate).toHaveBeenCalledWith(['']);
        done();
      });
    });
  });

  it('should redirect to the log out url on the "MepAuthenticateActionTypes.LOG_OUT_SUCCESS" action', (done) => {
    actions$ = of({ type: MepAuthenticateActionTypes.LOG_OUT_SUCCESS });

    windowStub.location.href = 'current_location';

    effects.loggedOut$.subscribe(() => {
      expect(windowStub.location.href).toBe(mepCredentialServiceStub.logoutUrl);
      done();
    });
  });
});
