import { async, TestBed } from '@angular/core/testing';
import { HcuiPurchaseOrderDataAccessModule } from './hcui-purchase-order-data-access.module';

describe('HcuiPurchaseOrderDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiPurchaseOrderDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiPurchaseOrderDataAccessModule).toBeDefined();
  });
});
