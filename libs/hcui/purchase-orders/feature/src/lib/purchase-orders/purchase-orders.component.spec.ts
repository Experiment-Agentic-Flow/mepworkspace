import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiCommonTestDoublesModule } from '@hcworkspace/ui-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { PurchaseOrdersComponent } from './purchase-orders.component';

describe('PurchaseOrdersComponent', () => {
  let component: PurchaseOrdersComponent;
  let fixture: ComponentFixture<PurchaseOrdersComponent>;

  @Component({ selector: 'mep-purchase-orders-panel', template: '' })
  class PurchaseOrdersPanelStub {
    @Input() isPanelOpen = false;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        PurchaseOrdersComponent,
        PurchaseOrdersPanelStub
      ],
      imports: [
        TranslocoTestingModule,
        UiCommonTestDoublesModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open the purchase orders side panel', () => {
    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    component.isCreatePurchaseOrderPanelOpen = false;

    component.createNewPurchaseOrder();

    expect(component.isCreatePurchaseOrderPanelOpen).toBeTruthy();
  });

  it('should close the purchase orders side panel', () => {
    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    component.isCreatePurchaseOrderPanelOpen = true;

    component.closePurchaseOrdersPanel();

    expect(component.isCreatePurchaseOrderPanelOpen).toBeFalsy();
  });
});
