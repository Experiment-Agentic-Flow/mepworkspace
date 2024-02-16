import { TestBed } from '@angular/core/testing';
import { HcuiTakeoffEstimateModelModule } from './hcui-takeoff-estimate-model.module';

describe('HcuiTakeoffEstimateModelModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HcuiTakeoffEstimateModelModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiTakeoffEstimateModelModule).toBeDefined();
  });
});
