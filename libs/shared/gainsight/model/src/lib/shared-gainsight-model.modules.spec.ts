import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedGainsightModelModule } from './shared-gainsight-model.module';

describe('SharedGainsightModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedGainsightModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedGainsightModelModule).toBeDefined();
  });
});
