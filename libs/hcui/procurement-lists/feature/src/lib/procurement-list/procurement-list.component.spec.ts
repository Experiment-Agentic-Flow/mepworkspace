import { ProcurementListGridComponent } from './../procurement-list-grid/procurement-list-grid.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ProcurementListComponent } from './procurement-list.component';
import { MockComponent } from 'ng-mocks';
import { Component, Input } from '@angular/core';
import { ProcurementListsFacade } from '@hcworkspace/hcui/procurement-lists/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { PurchaseOrder } from '@hcworkspace/data-models/estimate-models';
import { By } from '@angular/platform-browser';

describe('ProcurementListComponent', () => {
  let component: ProcurementListComponent;
  let fixture: ComponentFixture<ProcurementListComponent>;
  let procurementListsFacadeStub: ProcurementListsFacade;

  const purchaseOrdersMock: PurchaseOrder[] = [
    {
      id: '109',
      poNumber: '1236',
      status: 'draft',
      supplier: 'Supplier',
      description: 'Description of the Purchase Order',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
      externalNotes: 'External Notes',
      contact: null,
      site: null,
    },
    {
      id: '110',
      poNumber: '1234',
      status: 'draft',
      supplier: 'Supplier 110',
      description: 'Description of the Purchase Order',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
      externalNotes: 'External Notes',
      contact: null,
      site: null,
    },
    {
      id: '111',
      poNumber: '1234',
      status: 'draft',
      supplier: 'Supplier 111',
      description: 'Description of the Purchase Order',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
      externalNotes: 'External Notes',
      contact: null,
      site: null,
    },
    {
      id: '112',
      poNumber: '1235',
      status: 'confirmed',
      supplier: 'Supplier new',
      description: 'Description of the Purchase Order',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
      externalNotes: 'External Notes',
      contact: null,
      site: null,
    },
    {
      id: '113',
      poNumber: '1235',
      status: 'draft',
      supplier: 'Supplier new draft',
      description: 'Description of the Purchase Order',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
      externalNotes: 'External Notes',
      contact: null,
      site: null,
    },
  ];

  @Component({ selector: 'mep-procurement-lists-panel', template: '' })
  class ProcurementListsPanelStub {
    @Input() isPanelOpen;
  }

  @Component({ selector: 'mep-add-purchase-orders-items', template: '' })
  class AddPurchaseOrdersItemsStub {
    @Input() purchaseOrders;
    @Input() dialogVisible;
    @Input() numberOfSelectedItems;
    @Input() isOpenPurchaseOrder;
  }

  procurementListsFacadeStub = <any>{
    openSliderPanel() {},
    closeSliderPanel() {},
    loadPurchaseOrders() {},
    get isPanelOpen$() {
      return EMPTY;
    },
  };

  const procurementListStateServiceStub: StateService = <any>{
    get currency$() {
      return of();
    },
    get selectedEstimateId$() {
      return of('test');
    },
    get accessToken$() {
      return of('testToken');
    },
    get purchaseOrders$() {
      return of(purchaseOrdersMock);
    },
  };

  const estimateItemServiceStub: EstimateLineItemService = <any>{
    loadItems() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [
        ProcurementListComponent,
        ProcurementListsPanelStub,
        AddPurchaseOrdersItemsStub,
        MockComponent(ProcurementListGridComponent),
      ],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ProcurementListsFacade, useValue: procurementListsFacadeStub },
        { provide: StateService, useValue: procurementListStateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcurementListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set isAlive to false when ngOnDestroy() is called', () => {
    component.isAlive = true;
    fixture.detectChanges();

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.isAlive).toBeFalsy();
  });

  it('should call loadItems on ngOnInit() with specified filterOptions', () => {
    const stateService: StateService = TestBed.inject(StateService);

    const estimateId = '12231-544324';
    const accessToken = '0000545452';
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of(estimateId));
    spyOnProperty(stateService, 'accessToken$').and.returnValue(of(accessToken));

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const loadItemsSpy = spyOn(estimateLineItemService, 'loadItems');

    const fixture = TestBed.createComponent(ProcurementListComponent);
    fixture.detectChanges();

    expect(loadItemsSpy).toHaveBeenCalledTimes(1);

    const expectedRequestOptions = {
      filterOptions: {
        estimateId: estimateId,
      },
    };
    expect(loadItemsSpy).toHaveBeenCalledWith(component.procurementListItems, accessToken, expectedRequestOptions);
  });

  it('openProcurementListsPanel() should open the purchase order side panel', () => {
    spyOn(procurementListsFacadeStub, 'openSliderPanel');
    component.openProcurementListsPanel();
    expect(procurementListsFacadeStub.openSliderPanel).toHaveBeenCalledTimes(1);
  });

  it('closeProcurementListsPanel() should close the purchase order side panel', () => {
    spyOn(procurementListsFacadeStub, 'closeSliderPanel');
    component.closeProcurementListsPanel();
    expect(procurementListsFacadeStub.closeSliderPanel).toHaveBeenCalledTimes(1);
  });

  it('should set the isPanelOpen$ with the object from procurementListsFacade', () => {
    const expectedIsPanelOpen = true;
    spyOnProperty(procurementListsFacadeStub, 'isPanelOpen$').and.returnValue(of(expectedIsPanelOpen));
    fixture = TestBed.createComponent(ProcurementListComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
    const result = [];
    component.isPanelOpen$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedIsPanelOpen);
  });

  it('should load purchase orders with status draft and ordered by poNumber', () => {
    spyOn(procurementListsFacadeStub, 'loadPurchaseOrders');
    const expectedPurchaseOrders = [
      {
        id: '110',
        poNumber: '1234',
        status: 'draft',
        supplier: 'Supplier 110',
        description: 'Description of the Purchase Order',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: new Date('2021-01-25T08:28:18.000Z'),
        internalNotes: 'Notes',
        externalNotes: 'External Notes',
        contact: null,
        site: null,
      },
      {
        id: '111',
        poNumber: '1234',
        status: 'draft',
        supplier: 'Supplier 111',
        description: 'Description of the Purchase Order',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: new Date('2021-01-25T08:28:18.000Z'),
        internalNotes: 'Notes',
        externalNotes: 'External Notes',
        contact: null,
        site: null,
      },
      {
        id: '113',
        poNumber: '1235',
        status: 'draft',
        supplier: 'Supplier new draft',
        description: 'Description of the Purchase Order',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: new Date('2021-01-25T08:28:18.000Z'),
        internalNotes: 'Notes',
        externalNotes: 'External Notes',
        contact: null,
        site: null,
      },
      {
        id: '109',
        poNumber: '1236',
        status: 'draft',
        supplier: 'Supplier',
        description: 'Description of the Purchase Order',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: new Date('2021-01-25T08:28:18.000Z'),
        internalNotes: 'Notes',
        externalNotes: 'External Notes',
        contact: null,
        site: null,
      },
    ];
    const fixture = TestBed.createComponent(ProcurementListComponent);
    fixture.detectChanges();

    let filteredPurchaseOrders: PurchaseOrder[];
    component.purchaseOrders$.subscribe((data) => (filteredPurchaseOrders = data));

    expect(procurementListsFacadeStub.loadPurchaseOrders).toHaveBeenCalledTimes(1);
    expect(filteredPurchaseOrders).toEqual(expectedPurchaseOrders);
  });

  it('openAddItemsDialog() should set addPurchaseOrderDialogVisible to true', () => {
    component.addPurchaseOrderDialogVisible = false;

    component.openAddItemsDialog();

    expect(component.addPurchaseOrderDialogVisible).toEqual(true);
  });

  it('openAddItemsDialog() should set isOpenPurchaseOrder to false', () => {
    component.isOpenPurchaseOrder = true;

    component.openAddItemsDialog();

    expect(component.isOpenPurchaseOrder).toEqual(false);
  });

  it('closeAddItemsDialog() should set addPurchaseOrderDialogVisible value', () => {
    component.addPurchaseOrderDialogVisible = false;

    component.closeAddItemsDialog({ openPurchaseOrder: true, dialogVisible: true });

    expect(component.addPurchaseOrderDialogVisible).toEqual(true);
  });

  it('closeAddItemsDialog() should set isOpenPurchaseOrder value', () => {
    component.isOpenPurchaseOrder = false;

    component.closeAddItemsDialog({ openPurchaseOrder: true, dialogVisible: true });

    expect(component.isOpenPurchaseOrder).toEqual(true);
  });

  it('addToExistingPurchaseOrder() should set isOpenPurchaseOrder value', () => {
    component.isOpenPurchaseOrder = false;

    component.addToExistingPurchaseOrder({ openPurchaseOrder: true, dialogVisible: true });

    expect(component.isOpenPurchaseOrder).toEqual(true);
  });

  it('assignNumberOfSelectedItems should set the numberOfSelectedItems value if the event has a number value', () => {
    component.numberOfSelectedItems = 5;

    component.assignNumberOfSelectedItems(2);

    expect(component.numberOfSelectedItems).toEqual(2);
  });

  describe('raiseOrderButton', () => {
    it('should be disabled on component init', () => {
      const raiseOrderButton = fixture.debugElement.query(By.css('#raiseOrderButton'));

      expect(raiseOrderButton.nativeElement.disabled).toBeTruthy();
    });

    it('should be disabled if there are no selected items', () => {
      component.numberOfSelectedItems = 0;
      fixture.detectChanges();

      const raiseOrderButton = fixture.debugElement.query(By.css('#raiseOrderButton'));

      expect(raiseOrderButton.nativeElement.disabled).toBeTruthy();
    });

    it('should be enabled if there are selected items', () => {
      component.numberOfSelectedItems = 5;
      fixture.detectChanges();

      const raiseOrderButton = fixture.debugElement.query(By.css('#raiseOrderButton'));

      expect(raiseOrderButton.nativeElement.disabled).toBeFalsy();
    });
  });
});
