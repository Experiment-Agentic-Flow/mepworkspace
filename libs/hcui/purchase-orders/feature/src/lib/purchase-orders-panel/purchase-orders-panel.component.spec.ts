import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ReactiveFormsModule } from '@angular/forms';

import { PurchaseOrdersPanelComponent } from './purchase-orders-panel.component';
import { PurchaseOrdersFacade } from '@hcworkspace/hcui/purchase-orders/data-access';

describe('PurchaseOrdersPanelComponent', () => {
  let component: PurchaseOrdersPanelComponent;
  let fixture: ComponentFixture<PurchaseOrdersPanelComponent>;
  let purchaseOrderssFacadeStub: PurchaseOrdersFacade;

  purchaseOrderssFacadeStub = <any>{
    savePurchaseOrder(purchaseOrder) {},
  };

  @Component({ selector: 'mep-slider-panel', template: '' })
  class SliderPanelStub {
    @Input() canTrapFocus = true;
    @Input() isOpen = false;
    @Input() isFooterHidden = false;
    @Input() isHeaderHidden = false;
    @Input() showCloseBtn = true;
    @Input() panelWidth = 320;
  }

  @Component({ selector: 'hcworkspace-purchase-orders', template: '' })
  class PurchaseOrdersComponent {}

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PurchaseOrdersPanelComponent,PurchaseOrdersComponent, SliderPanelStub],
      imports: [TranslocoTestingModule, ReactiveFormsModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: PurchaseOrdersFacade, useFactory: () => purchaseOrderssFacadeStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseOrdersPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.purchaseOrderForm).not.toBeNull();
  });

  it('should emit an event which indicates closing of the purchase orders side panel', () => {
    spyOn(component.closePurchaseOrdersPanel, 'emit');

    component.closePanel();

    expect(component.closePurchaseOrdersPanel.emit).toHaveBeenCalledWith('close');
  });

  it('should change the current purchase order status', () => {
    const status = { type: 'confimed', name: 'Confirmed' };

    component.onStatusChanged(status);

    expect(component.currentStatus).toEqual(status);
  });

  describe('onSubmit', () => {
    it('should call savePurchaseOrder when the form is valid', () => {
      spyOn(purchaseOrderssFacadeStub, 'savePurchaseOrder');
      const status = { type: 'confirmed', name: 'Confirmed' };
      component.currentStatus = status;
      fixture.detectChanges();

      component.onSubmit();

      expect(component.purchaseOrderForm.valid).toEqual(true);
      expect(purchaseOrderssFacadeStub.savePurchaseOrder).toHaveBeenCalledTimes(1);
    });


    it('should close the slider when the form is submitted', () => {
      const status = { type: 'confirmed', name: 'Confirmed' };
      component.currentStatus = status;
      spyOn(component.closePurchaseOrdersPanel, 'emit').and.callThrough();
      fixture.detectChanges();

      component.onSubmit();

      expect(component.closePurchaseOrdersPanel.emit).toHaveBeenCalledWith('close');
    });

    it('should clear the form onOpenPanel', () => {
      const statuses = [{ type: 'draft', name: 'Draft' }];
      component.statuses = statuses;
      fixture.detectChanges();

      component.onOpenPanel();

      expect(component.currentStatus).toEqual(statuses[0]);
      expect(component.purchaseOrderForm.get('purchaseOrderNumber').value).toEqual('');
      expect(component.purchaseOrderForm.get('description').value).toEqual('');
      expect(component.purchaseOrderForm.get('internalNotes').value).toEqual('');
    });
  });
});
