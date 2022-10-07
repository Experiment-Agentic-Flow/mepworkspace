import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiEstimatesModelModule } from './hcui-estimates-model.module';

describe('HcuiEstimatesModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimatesModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiEstimatesModelModule).toBeDefined();
  });
});
