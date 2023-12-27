import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { ScaleChangeOrchestratorEffects } from './scale-change-orchestrator.effects';

describe('LinkLineItemOrchestratorEffects', () => {
  let actions$: Observable<any>;
  let effects: ScaleChangeOrchestratorEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ScaleChangeOrchestratorEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.inject(ScaleChangeOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
