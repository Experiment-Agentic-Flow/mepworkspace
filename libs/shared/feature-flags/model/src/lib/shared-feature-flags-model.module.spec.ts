import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedFeatureFlagsModelModule } from './shared-feature-flags-model.module';

describe('SharedFeatureFlagsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedFeatureFlagsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedFeatureFlagsModelModule).toBeDefined();
  });
});
