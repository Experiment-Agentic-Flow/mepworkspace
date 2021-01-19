import { async, TestBed } from '@angular/core/testing';
import { HcuiPurchaseOrdersFeatureModule } from './hcui-purchase-orders-feature.module';

describe('HcuiPurchaseOrdersFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiPurchaseOrdersFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiPurchaseOrdersFeatureModule).toBeDefined();
  });
});
