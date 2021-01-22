import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseOrdersPanelComponent } from './purchase-orders-panel.component';

describe('PurchaseOrdersPanelComponent', () => {
  let component: PurchaseOrdersPanelComponent;
  let fixture: ComponentFixture<PurchaseOrdersPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseOrdersPanelComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseOrdersPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
