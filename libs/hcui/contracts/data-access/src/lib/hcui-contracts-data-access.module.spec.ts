import { async, TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiContractsDataAccessModule } from './hcui-contracts-data-access.module';

describe('HcuiContractsDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContractsDataAccessModule.forRoot(<any>{})],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContractsDataAccessModule).toBeDefined();
  });
});