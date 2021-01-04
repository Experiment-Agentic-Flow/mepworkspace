import { async, TestBed } from '@angular/core/testing';
import { HcuiContractsFeatureModule } from './hcui-contracts-feature.module';

describe('HcuiContractsFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContractsFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContractsFeatureModule).toBeDefined();
  });
});
