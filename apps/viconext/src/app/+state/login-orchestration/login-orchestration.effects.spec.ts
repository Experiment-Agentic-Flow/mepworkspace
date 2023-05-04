import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { LoginOrchestrationEffects } from './login-orchestration.effects';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;
  let effects: LoginOrchestrationEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.inject(LoginOrchestrationEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
