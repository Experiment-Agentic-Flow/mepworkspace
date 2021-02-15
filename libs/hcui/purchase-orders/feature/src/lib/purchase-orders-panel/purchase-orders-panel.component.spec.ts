import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ReactiveFormsModule } from '@angular/forms';

import { PurchaseOrdersPanelComponent } from './purchase-orders-panel.component';

describe('PurchaseOrdersPanelComponent', () => {
  let component: PurchaseOrdersPanelComponent;
  let fixture: ComponentFixture<PurchaseOrdersPanelComponent>;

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
    it('should emit savePurchaseOrder event when Create button is pressed ', () => {
      spyOn(component.savePurchaseOrder, 'emit').and.callThrough();
      const status = { type: 'confirmed', name: 'Confirmed' };
      component.currentStatus = status;
      fixture.detectChanges();

      component.onSubmit();

      expect(component.savePurchaseOrder.emit).toHaveBeenCalledTimes(1);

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
