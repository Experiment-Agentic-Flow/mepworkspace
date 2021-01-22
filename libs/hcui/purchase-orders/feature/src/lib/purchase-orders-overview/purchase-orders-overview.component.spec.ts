import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseOrdersOverviewComponent } from './purchase-orders-overview.component';

describe('PurchaseOrdersOverviewComponent', () => {
  let component: PurchaseOrdersOverviewComponent;
  let fixture: ComponentFixture<PurchaseOrdersOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseOrdersOverviewComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseOrdersOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
