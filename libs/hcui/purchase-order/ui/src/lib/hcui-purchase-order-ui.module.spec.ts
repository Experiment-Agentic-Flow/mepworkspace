import { async, TestBed } from '@angular/core/testing';
import { HcuiPurchaseOrderUiModule } from './hcui-purchase-order-ui.module';

describe('HcuiPurchaseOrderUiModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiPurchaseOrderUiModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiPurchaseOrderUiModule).toBeDefined();
  });
});
