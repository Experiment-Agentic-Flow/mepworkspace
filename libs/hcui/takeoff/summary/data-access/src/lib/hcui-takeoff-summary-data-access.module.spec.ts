import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTakeoffSummaryDataAccessModule } from './hcui-takeoff-summary-data-access.module';

describe('HcuiTakeoffSummaryDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffSummaryDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiTakeoffSummaryDataAccessModule).toBeDefined();
  });
});
