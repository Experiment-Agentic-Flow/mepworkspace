import { using } from 'jasmine-test-cases';
import { PurchaseOrdersFacade } from '@hcworkspace/hcui/purchase-orders/data-access';
import { PurchaseOrder } from '@hcworkspace/data-models/contract-management-models';
import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';

import { PurchaseOrdersPanelComponent } from './purchase-orders-panel.component';

describe('PurchaseOrdersPanelComponent', () => {
  let component: PurchaseOrdersPanelComponent;
  let fixture: ComponentFixture<PurchaseOrdersPanelComponent>;
  let purchaseOrdersFacadeStub: PurchaseOrdersFacade;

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
  const purchaseOrders: PurchaseOrder[] = [
    {
      id: '111',
      poNumber: '1234',
      status: 'draft',
      supplier: 'Supplier',
      description: 'Description of the Purchase Order',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
    },
  ];

  purchaseOrdersFacadeStub = <any>{
    get isPanelOpen$() {
      return of();
    },
    get purchaseOrders$() {
      return of(purchaseOrders);
    },
    get busySpinnerStatus$() {
      return of();
    },
    savePurchaseOrder(purchaseOrder) {},
    closePanel() {},
    openPanel() {},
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
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: PurchaseOrdersFacade, useValue: purchaseOrdersFacadeStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseOrdersPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    spyOnProperty(purchaseOrdersFacadeStub, 'purchaseOrders$').and.returnValue(of([]));
    spyOnProperty(purchaseOrdersFacadeStub, 'isPanelOpen$').and.returnValue(of(false));
    fixture = TestBed.createComponent(PurchaseOrdersPanelComponent);

    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should init form when component is created', () => {
    expect(component.purchaseOrderForm).not.toBeNull();
  });

  it('should emit an event which indicates closing of the purchase orders side panel', () => {
    spyOn(component.closePurchaseOrdersPanel, 'emit');

    component.onClosePanel();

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

    it('should set a new creation date if creating a new Purchase Order', () => {
      component.initForm();
      spyOn(component.savePurchaseOrder, 'emit').and.callThrough();
      spyOn(component.closePurchaseOrdersPanel, 'emit');
      const status = { type: 'confirmed', name: 'Confirmed' };
      component.currentStatus = status;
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
      component.savePurchaseOrder.subscribe((purchaseOrder: PurchaseOrder) => {
        expect(purchaseOrder.creationDate).not.toBeNull();
      });
      fixture.detectChanges();

      component.onSubmit();
    });
  });

  it('should format the date', () => {
    const expectedDate = '09/24/2020';
    const date = new Date(2020, 8, 24);
    fixture.detectChanges();

    const result = component.formatter(date);

    expect(result).toEqual(expectedDate);
  });

  it('should get the formated date', () => {
    component.initForm();
    component.selectedPurchaseOrder = testPurchaseOrder;
    const expectedDate = '01/25/2021';
    fixture.detectChanges();

    const result = component.formattedCreationDate;
    expect(result).toEqual(expectedDate);
  });

  using
    .cases(
      [
        {
          id: '111',
          poNumber: '1234',
          status: 'confirmed',
          supplier: 'Supplier',
          description: 'Description of the Purchase Order',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: null,
          internalNotes: 'Notes',
        },
      ],
      [
        {
          id: '111',
          poNumber: '1234',
          status: 'confirmed',
          supplier: 'Supplier',
          description: 'Description of the Purchase Order',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: undefined,
          internalNotes: 'Notes',
        },
      ],
      [
        {
          id: '111',
          poNumber: '1234',
          status: 'confirmed',
          supplier: 'Supplier',
          description: 'Description of the Purchase Order',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: '',
          internalNotes: 'Notes',
        },
      ]
    )
    .it('should not format the date if it is invalid', (purchaseOrder) => {
      component.initForm();
      component.selectedPurchaseOrder = purchaseOrder;
      const expectedDate = '';
      fixture.detectChanges();

      const result = component.formattedCreationDate;
      expect(result).toEqual(expectedDate);
    });

  it('should get the selected Purchase Order', () => {
    component.isPanelOpen = true;
    component.selectedPurchaseOrder = testPurchaseOrder;
    fixture.detectChanges();

    const result = component.selectedPurchaseOrder;

    expect(result).toEqual(testPurchaseOrder);
  });

  it('should close panel', () => {
    spyOn(component.closePurchaseOrdersPanel, 'emit');
    fixture.detectChanges();

    component.onClosePanel();

    expect(component.closePurchaseOrdersPanel.emit).toHaveBeenCalled();
  });

  it('onDelete should emit delete', () => {
    spyOn(component.deletePurchaseOrder, 'emit');
    component.selectedPurchaseOrder = testPurchaseOrder;
    fixture.detectChanges();

    component.onDelete();

    expect(component.deletePurchaseOrder.emit).toHaveBeenCalled();
  });

  using
    .cases(
      [
        {
          id: '111',
          poNumber: '1234',
          status: 'confirmed',
          supplier: 'Supplier',
          description: 'Description of the Purchase Order',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: new Date('2021-01-25T06:28:18.000Z'),
          internalNotes: 'Notes',
        },
        true,
      ],
      [
        {
          id: '',
          poNumber: '',
          status: '',
          supplier: '',
          description: '',
          dateRequired: '',
          creationDate: '',
          internalNotes: '',
        },
        false,
      ]
    )
    .it('should change isEdit if creating or editing a purchase order', (purchaseOrder, expectedValue) => {
      const testStatuses: { type: string; name: any }[] = [
        { type: 'draft', name: 'Draft' },
        { type: 'confirmed', name: 'Confirmed' },
      ];
      component.statuses = testStatuses;
      component.selectedPurchaseOrder = purchaseOrder;
      fixture.detectChanges();

      component.onOpenPanel();

      expect(component.isEdit).toEqual(expectedValue);
    });

  using
    .cases(
      [
        {
          id: '',
          poNumber: '',
          status: '',
          supplier: '',
          description: '',
          dateRequired: '',
          creationDate: '',
          internalNotes: '',
        },
        { type: 'draft', name: 'Draft' },
      ],
      [
        {
          id: '111',
          poNumber: '1234',
          status: 'confirmed',
          supplier: 'Supplier',
          description: 'Description of the Purchase Order',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: '',
          internalNotes: 'Notes',
        },
        { type: 'confirmed', name: 'Confirmed' },
      ],
      [
        {
          id: '111',
          poNumber: '1234',
          status: 'draft',
          supplier: 'Supplier',
          description: 'Description of the Purchase Order',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: '',
          internalNotes: 'Notes',
        },
        { type: 'draft', name: 'Draft' },
      ]
    )
    .it('should change current status if creating or editing a purchase order', (purchaseOrder, expectedValue) => {
      const testStatuses: { type: string; name: any }[] = [
        { type: 'draft', name: 'Draft' },
        { type: 'confirmed', name: 'Confirmed' },
      ];
      component.statuses = testStatuses;
      component.selectedPurchaseOrder = purchaseOrder;
      fixture.detectChanges();

      component.onOpenPanel();

      expect(component.currentStatus).toEqual(expectedValue);
    });

  it('should set form data when opening the panel', () => {
    const testStatuses: { type: string; name: any }[] = [
      { type: 'draft', name: 'Draft' },
      { type: 'confirmed', name: 'Confirmed' },
    ];
    component.statuses = testStatuses;
    component.initForm();
    component.selectedPurchaseOrder = testPurchaseOrder;
    fixture.detectChanges();

    component.onOpenPanel();

    expect(component.purchaseOrderForm.get('purchaseOrderNumber').value).toEqual('1234');
    expect(component.purchaseOrderForm.get('status').value).toEqual('draft');
    expect(component.purchaseOrderForm.get('description').value).toEqual('Description of the Purchase Order');
    expect(component.purchaseOrderForm.get('internalNotes').value).toEqual('Notes');
    expect(component.purchaseOrderForm.get('creationDate').value).toEqual(new Date('2021-01-25T08:28:18.000Z'));
  });
});
