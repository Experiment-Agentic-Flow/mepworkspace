import { async, TestBed } from '@angular/core/testing';
import { HcuiSummaryDataAccessModule } from './hcui-summary-data-access.module';

describe('HcuiSummaryDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiSummaryDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiSummaryDataAccessModule).toBeDefined();
  });
});
