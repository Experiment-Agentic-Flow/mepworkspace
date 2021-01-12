import { async, TestBed } from '@angular/core/testing';
import { HcuiPurchaseOrderFeatureModule } from './hcui-purchase-order-feature.module';

describe('HcuiPurchaseOrderFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiPurchaseOrderFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiPurchaseOrderFeatureModule).toBeDefined();
  });
});
