import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedCanvasFrameworkFeatureModule } from './shared-canvas-framework-feature.module';

describe('SharedCanvasFrameworkFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedCanvasFrameworkFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedCanvasFrameworkFeatureModule).toBeDefined();
  });
});
