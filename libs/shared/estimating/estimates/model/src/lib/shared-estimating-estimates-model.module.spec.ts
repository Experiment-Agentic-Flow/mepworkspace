import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedEstimatesModelModule } from './shared-estimating-estimates-model.module';

describe('SharedEstimatesModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatesModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedEstimatesModelModule).toBeDefined();
  });
});
