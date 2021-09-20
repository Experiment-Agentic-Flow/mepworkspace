import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiEstimateExportDataAccessModule } from './hcui-estimate-export-data-access.module';

describe('HcuiEstimateExportDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimateExportDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiEstimateExportDataAccessModule).toBeDefined();
  });
});
