import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTakeoffEstimateDataAccessModule } from './hcui-takeoff-estimate-data-access.module';

describe('HcuiTakeoffEstimateDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffEstimateDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiTakeoffEstimateDataAccessModule).toBeDefined();
  });
});
