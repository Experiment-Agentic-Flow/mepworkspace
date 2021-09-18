import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiSummaryDataAccessModule } from './hcui-summary-data-access.module';

describe('HcuiSummaryDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiSummaryDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiSummaryDataAccessModule).toBeDefined();
  });
});
