import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { SplitPrimaryDrawingOrchestrationEffects } from './split-primary-drawing.orchestration.effects';

describe('SplitPrimaryDrawingOrchestrationEffects', () => {
  let actions$: Observable<any>;
  let effects: SplitPrimaryDrawingOrchestrationEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SplitPrimaryDrawingOrchestrationEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(SplitPrimaryDrawingOrchestrationEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
