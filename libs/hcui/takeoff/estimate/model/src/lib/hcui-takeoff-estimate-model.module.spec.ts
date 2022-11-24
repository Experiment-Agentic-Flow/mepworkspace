import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiTakeoffEstimateModelModule } from './hcui-estimate-takeoff-model.module';

describe('HcuiTakeoffEstimateModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffEstimateModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiTakeoffEstimateModelModule).toBeDefined();
  });
});
