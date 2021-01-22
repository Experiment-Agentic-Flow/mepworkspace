import { async, TestBed } from '@angular/core/testing';
import { HcuiPurchaseOrdersDataAccessModule } from './hcui-purchase-orders-data-access.module';

describe('HcuiPurchaseOrdersDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiPurchaseOrdersDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiPurchaseOrdersDataAccessModule).toBeDefined();
  });
});
