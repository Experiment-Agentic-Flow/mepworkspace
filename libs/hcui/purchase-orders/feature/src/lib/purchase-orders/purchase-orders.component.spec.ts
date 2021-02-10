import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { PurchaseOrder, PurchaseOrdersFacade } from '@hcworkspace/hcui/purchase-orders/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { PurchaseOrdersComponent } from './purchase-orders.component';
import { DxDataGridModule } from 'devextreme-angular';

describe('PurchaseOrdersComponent', () => {
  let component: PurchaseOrdersComponent;
  let fixture: ComponentFixture<PurchaseOrdersComponent>;
  let purchaseOrdersFacadeStub: PurchaseOrdersFacade;

  @Component({ selector: 'mep-purchase-orders-panel', template: '' })
  class PurchaseOrdersPanelStub {
    @Input() isPanelOpen = false;
  }
  const purchaseOrders: PurchaseOrder[] = [
    {
      id: '111',
      poNumber: '1234',
      status: 'Draft',
      supplier: 'Supplier',
      description: 'Description of the Purchase Order',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
    },
  ];
  purchaseOrdersFacadeStub = <any>{
    get purchaseOrders$() {
      return of(purchaseOrders);
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PurchaseOrdersComponent, PurchaseOrdersPanelStub],
      imports: [DxDataGridModule, TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: PurchaseOrdersFacade, useValue: purchaseOrdersFacadeStub },
      ],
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

  it('should load all purchase orders', waitForAsync(() => {
      fixture.whenStable().then(() => {
        let emits: PurchaseOrder[];
        component.purchaseOrders$.subscribe((data) => {
          emits = data;
        });
        expect(emits).toEqual(purchaseOrders);
      });
    }));

  it('should format date', () => {
    const expectedDate = '09/24/2020';
    const date = new Date(2020, 8, 24);

    const result = component.dateFormatter.formatter(date);

    expect(component.localizationLanguage).toEqual('en');
    expect(result).toEqual(expectedDate);
  });

  it('should return date if date is valid while parsing it', () => {
    const date = new Date(2020, 8, 24);
    spyOn(component.dateFns, 'parse').and.returnValues(date);
    spyOn(component.dateFns, 'isValid').and.returnValues(true);
    spyOn(component.dateFns, 'toDate').and.callThrough();

    const result = component.dateFormatter.parser(date);

    expect(result).toEqual(date);
  });

  it('should return empty string if date is not valid while parsing it', () => {
    const date = 'invalid date';
    spyOn(component.dateFns, 'parse').and.returnValues(date);
    spyOn(component.dateFns, 'isValid').and.returnValues(false);
    spyOn(component.dateFns, 'toDate').and.callThrough();

    const result = component.dateFormatter.parser(date);

    expect(result).toEqual('');
  });
});
