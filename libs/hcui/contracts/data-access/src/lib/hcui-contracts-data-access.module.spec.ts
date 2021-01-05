import { async, TestBed } from '@angular/core/testing';
import { HcuiContractsDataAccessModule } from './hcui-contracts-data-access.module';

describe('HcuiContractsDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContractsDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContractsDataAccessModule).toBeDefined();
  });
});
