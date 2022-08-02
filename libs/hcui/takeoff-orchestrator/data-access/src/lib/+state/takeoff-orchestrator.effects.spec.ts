import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { TakeoffOrchestratorEffects } from './takeoff-orchestrator.effects';

describe('TakeoffOrchestratorEffects', () => {
  let actions$: Observable<any>;
  let effects: TakeoffOrchestratorEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TakeoffOrchestratorEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.inject(TakeoffOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
