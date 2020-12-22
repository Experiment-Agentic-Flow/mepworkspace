import { async, TestBed } from '@angular/core/testing';
import { HcuiContractsUiModule } from './hcui-contracts-ui.module';

describe('HcuiContractsUiModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContractsUiModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContractsUiModule).toBeDefined();
  });
});
