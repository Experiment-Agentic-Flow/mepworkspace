import { TestBed } from '@angular/core/testing';
import { SharedCanvasFrameworkFeatureStateService } from './shared-canvas-framework-feature-state.service';

describe('SharedCanvasFrameworkFeatureStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedCanvasFrameworkFeatureStateService,
     ],
    });
  });

  it('should exist', () => {
    const stateService = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
    expect(stateService).toBeDefined();
  })
});
