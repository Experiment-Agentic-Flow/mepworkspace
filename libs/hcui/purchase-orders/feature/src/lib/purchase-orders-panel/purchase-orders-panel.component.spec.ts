import { By } from '@angular/platform-browser';
import { PurchaseOrder } from '@hcworkspace/hcui/purchase-orders/data-access';
import { Component, Input, DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ReactiveFormsModule } from '@angular/forms';

import { PurchaseOrdersPanelComponent } from './purchase-orders-panel.component';
import { title } from 'process';

describe('PurchaseOrdersPanelComponent', () => {
  let component: PurchaseOrdersPanelComponent;
  let fixture: ComponentFixture<PurchaseOrdersPanelComponent>;

  const testPurchaseOrder: PurchaseOrder = {
    id: '111',
    poNumber: '1234',
    status: 'draft',
    supplier: 'Supplier',
    description: 'Description of the Purchase Order',
    dateRequired: new Date('2021-01-25T06:28:18.000Z'),
    creationDate: new Date('2021-01-25T08:28:18.000Z'),
    internalNotes: 'Notes',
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
      declarations: [PurchaseOrdersPanelComponent, PurchaseOrdersComponent, SliderPanelStub],
      imports: [TranslocoTestingModule, ReactiveFormsModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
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
      spyOn(component.savePurchaseOrder, 'emit');
      const status = { type: 'confirmed', name: 'Confirmed' };
      component.currentStatus = status;
      component.selectedPurchaseOrder = testPurchaseOrder;
      fixture.detectChanges();

      component.onSubmit();

      expect(component.savePurchaseOrder.emit).toHaveBeenCalledTimes(1);
    });

    it('should close the slider when the form is submitted', () => {
      const status = { type: 'confirmed', name: 'Confirmed' };
      component.currentStatus = status;
      component.selectedPurchaseOrder = testPurchaseOrder;
      spyOn(component.closePurchaseOrdersPanel, 'emit');
      fixture.detectChanges();

      component.onSubmit();

      expect(component.closePurchaseOrdersPanel.emit).toHaveBeenCalledWith('close');
    });

    it('should set a new date if creationDate is null', () => {
      component.initForm();
      spyOn(component.savePurchaseOrder, 'emit');
      spyOn(component.closePurchaseOrdersPanel, 'emit');
      const status = { type: 'confirmed', name: 'Confirmed' };
      component.currentStatus = status;
      const testPO: PurchaseOrder = {
        id: '111',
        poNumber: '1234',
        status: 'confirmed',
        supplier: 'Supplier',
        description: 'Description of the Purchase Order',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: null,
        internalNotes: 'Notes',
      };
      component.purchaseOrderForm.get('purchaseOrderNumber').setValue('1234');
      component.purchaseOrderForm.get('description').setValue('Description of the Purchase Order');
      component.purchaseOrderForm.get('internalNotes').setValue('Notes');
      component.selectedPurchaseOrder = testPO;
      fixture.detectChanges();

      component.onSubmit();

      expect(component.savePurchaseOrder.emit).toHaveBeenCalledTimes(1);
      expect(component.closePurchaseOrdersPanel.emit).toHaveBeenCalledTimes(1);
      const emitedPurchaseOrder = component.savePurchaseOrder.emit();
      expect(emitedPurchaseOrder).not.toBeNull();
    });
  });

  it('should set form data with selection data', () => {
    component.initForm();
    component.selectedPurchaseOrder = testPurchaseOrder;
    fixture.detectChanges();

    component.setFormData();

    expect(component.purchaseOrderForm.get('purchaseOrderNumber').value).toEqual('1234');
    expect(component.purchaseOrderForm.get('status').value).toEqual('draft');
    expect(component.purchaseOrderForm.get('description').value).toEqual('Description of the Purchase Order');
    expect(component.purchaseOrderForm.get('internalNotes').value).toEqual('Notes');
    expect(component.purchaseOrderForm.get('creationDate').value).toEqual(new Date('2021-01-25T08:28:18.000Z'));
  });

  it('should format the date', () => {
    const expectedDate = '09/24/2020';
    const date = new Date(2020, 8, 24);

    const result = component.formatter(date);

    expect(result).toEqual(expectedDate);
  });

  it('should get the formated date', () => {
    component.initForm();
    component.purchaseOrderForm.get('creationDate').setValue('2020, 8, 24');
    const expectedDate = '08/24/2020';

    const result = component.formattedCreationDate;
    expect(result).toEqual(expectedDate);
  });

  it('should get the selected Purchase Order', () => {
    component.selectedPurchaseOrder = testPurchaseOrder;

    const result = component.selectedPurchaseOrder;

    expect(result).toEqual(testPurchaseOrder);
  });

  it('should do onOpenPanel if isPanelOpen is true', () => {
    component.isPanelOpen = true;
    spyOn(component, 'onOpenPanel');

    component.selectedPurchaseOrder = testPurchaseOrder;

    expect(component.onOpenPanel).toHaveBeenCalledTimes(1);
  });

  it('should not do onOpenPanel if isPanelOpen is true', () => {
    component.isPanelOpen = false;
    spyOn(component, 'onOpenPanel');

    component.selectedPurchaseOrder = testPurchaseOrder;

    expect(component.onOpenPanel).toHaveBeenCalledTimes(0);
  });

  it('should set form data and setup panel for edit if the selected purchase order id is not empty', () => {
    component.initForm();
    component.selectedPurchaseOrder = testPurchaseOrder;
    spyOn(component, 'setFormData');
    spyOn(component, 'setupPanelForCreate');
    spyOn(component, 'setupPanelForEdit');

    component.onOpenPanel();

    expect(component.setFormData).toHaveBeenCalledTimes(1);
    expect(component.setupPanelForCreate).toHaveBeenCalledTimes(0);
    expect(component.setupPanelForEdit).toHaveBeenCalledTimes(1);
  });

  it('should set form data and setup panel for create if the selected purchase order id is empty', () => {
    component.initForm();
    const testPO: PurchaseOrder = {
      id: '',
      poNumber: '1234',
      status: 'confirmed',
      supplier: 'Supplier',
      description: 'Description of the Purchase Order',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: null,
      internalNotes: 'Notes',
    };
    component.selectedPurchaseOrder = testPO;
    spyOn(component, 'setFormData');
    spyOn(component, 'setupPanelForCreate');
    spyOn(component, 'setupPanelForEdit');

    component.onOpenPanel();

    expect(component.setFormData).toHaveBeenCalledTimes(1);
    expect(component.setupPanelForCreate).toHaveBeenCalledTimes(1);
    expect(component.setupPanelForEdit).toHaveBeenCalledTimes(0);
  });

  // it('should setup the slider panel for editing', () => {
  //   const translation: TranslocoService = TestBed.inject(TranslocoService);
  //   const buttonTextExpected = 'edit button';
  //   spyOn(translation, 'translate').and.callFake(function(translateParam, params, language) {
  //     if (translateParam === 'purchaseOrders.purchaseOrdersPanel.saveButton') {
  //       return buttonTextExpected as any;
  //     }
  //     return 'somethingElse' as any;
  //   });
  //   component.initForm();
  //   component.selectedPurchaseOrder = testPurchaseOrder;
  //   component.purchaseOrderPanelTitle = fixture.debugElement.query(By.css('title'))
  //   console.log(fixture.debugElement)
  //   fixture.detectChanges();

  //   component.setupPanelForEdit();

  //   const editButton = component.purchaseOrderOkButton.nativeElement;
  //   expect(editButton.textContent).toEqual(buttonTextExpected);
  // });
});
