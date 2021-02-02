import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { PurchaseOrdersComponent } from './purchase-orders.component';

describe('PurchaseOrdersComponent', () => {
  let component: PurchaseOrdersComponent;
  let fixture: ComponentFixture<PurchaseOrdersComponent>;

  @Component({ selector: 'mep-purchase-orders-panel', template: '' })
  class PurchaseOrdersPanelStub {
    @Input() isPanelOpen = false;
  }
  @Component({ selector: 'trimble-button', template: '' })
  class TrimbleButtonStub {}

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PurchaseOrdersComponent, PurchaseOrdersPanelStub, TrimbleButtonStub],
      imports: [TranslocoTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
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
    component.isPurchaseOrdersPanelOpen = false;
    component.openPurchaseOrdersPanel();
    expect(component.isPurchaseOrdersPanelOpen).toBeTruthy();
  });

  it('should close the purchase orders side panel', () => {
    component.isPurchaseOrdersPanelOpen = true;
    component.closePurchaseOrdersPanel();
    expect(component.isPurchaseOrdersPanelOpen).toBeFalsy();
  });
});
