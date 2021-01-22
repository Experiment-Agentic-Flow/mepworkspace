import { async, TestBed } from '@angular/core/testing';
import { HcuiPurchaseOrdersUiModule } from './hcui-purchase-orders-ui.module';

describe('HcuiPurchaseOrdersUiModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiPurchaseOrdersUiModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiPurchaseOrdersUiModule).toBeDefined();
  });
});
