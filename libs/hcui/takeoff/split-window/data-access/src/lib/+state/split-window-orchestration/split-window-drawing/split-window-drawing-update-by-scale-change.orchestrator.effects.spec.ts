import { TestBed } from '@angular/core/testing';

import { SplitWindowDrawingUpdateByScaleChangeOrchestratorEffects } from './split-window-drawing-update-by-scale-change.orchestrator.effects.js';

describe('SplitWindowDrawingUpdateByScaleChangeOrchestratorEffectsTs', () => {
  let service: SplitWindowDrawingUpdateByScaleChangeOrchestratorEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SplitWindowDrawingUpdateByScaleChangeOrchestratorEffects);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
