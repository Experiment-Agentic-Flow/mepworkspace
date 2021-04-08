import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MepAuthenticateActionTypes } from '@hcworkspace/shared/mep-authenticate/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';

import { LoginEffects } from './login.effects';

describe('LoginEffects', () => {
  let actions$: Observable<any>;
  let effects: LoginEffects;

  const routerMock: Router = <any>{
    navigate() { }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useFactory: () => routerMock },
        LoginEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.inject(LoginEffects);
  });

  beforeEach(() => {
    spyOn(routerMock, 'navigate');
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
        expect(routerMock.navigate).toHaveBeenCalledWith(['']);
        done();
      });
    });
  })
});
