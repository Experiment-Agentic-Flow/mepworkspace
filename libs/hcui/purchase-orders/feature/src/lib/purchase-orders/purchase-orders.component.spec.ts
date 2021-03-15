import { Component, Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { PurchaseOrder, PurchaseOrdersFacade } from '@hcworkspace/hcui/purchase-orders/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { PurchaseOrdersComponent } from './purchase-orders.component';
import { DxDataGridModule } from 'devextreme-angular';
import { StateService } from '../application-services/state.service';
import { Site } from '@hcworkspace/shared/sites/data-access';

describe('PurchaseOrdersComponent', () => {
  let component: PurchaseOrdersComponent;
  let fixture: ComponentFixture<PurchaseOrdersComponent>;
  let purchaseOrdersFacadeStub: PurchaseOrdersFacade;

  @Component({ selector: 'mep-purchase-orders-panel', template: '' })
  class PurchaseOrdersPanelStub {
    @Input() isPanelOpen = false;
    @Input() selectedPurchaseOrder = null;
    @Input() sites;
  }
  @Directive({ selector: '[mepSpinner]' })
  class BusyStubDirective {
    @Input() mepSpinner;
    @Input() mepSpinnerSize;
    @Input() mepSpinnerPosition;
  }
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
    get purchaseOrders$() {
      return of(purchaseOrders);
    },
    get busySpinnerStatus$() {
      return of();
    },
    savePurchaseOrder(purchaseOrder) {},
    loadSites() {},
  };

  const sites: Site[] = [
    {
      id: '3121',
      name: 'name example',
      stateProvince: 'state example',
      postalCode: 'postal example',
      country: 'country example',
      city: 'city example',
      addressLine1: 'ad1',
      addressLine2: 'ad2',
    },
  ];
  const stateServiceStub = <any>{
    get sites$() {
      return of(sites);
    },
    isFeatureSites$: of(false),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PurchaseOrdersComponent, PurchaseOrdersPanelStub, BusyStubDirective],
      imports: [TranslocoTestingModule, DxDataGridModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: PurchaseOrdersFacade, useFactory: () => purchaseOrdersFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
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

  it('should translate the status of the purchase order', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const spyTranslocoService = spyOn(translocoService, 'translateObject');
    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.translateStatus('draft');

    expect(spyTranslocoService).toHaveBeenCalledTimes(1);
  });

  it('should open the purchase orders side panel and set the selected Purchase Order to empty values', () => {
    component.isPurchaseOrdersPanelOpen = false;
    const expectedPurchaseOrder: PurchaseOrder = {
      id: '',
      poNumber: '',
      status: '',
      supplier: '',
      description: '',
      dateRequired: null,
      creationDate: null,
      internalNotes: '',
    };

    component.openPurchaseOrdersPanel();

    expect(component.isPurchaseOrdersPanelOpen).toBeTruthy();
    expect(component.selectedPurchaseOrder).toEqual(expectedPurchaseOrder);
  });

  it('should close the purchase orders side panel', () => {
    component.isPurchaseOrdersPanelOpen = true;
    component.closePurchaseOrdersPanel();
    expect(component.isPurchaseOrdersPanelOpen).toBeFalsy();
  });

  it(
    'should load all purchase orders',
    waitForAsync(() => {
      fixture.whenStable().then(() => {
        let emits: PurchaseOrder[];
        component.purchaseOrders$.subscribe((data) => {
          emits = data;
        });
        expect(emits).toEqual(purchaseOrders);
      });
    })
  );

  it('should format date', () => {
    const expectedDate = '09/24/2020';
    const date = new Date(2020, 8, 24);

    const result = component.dateFormatter.formatter(date);

    expect(component.localizationLanguage).toEqual('en');
    expect(result).toEqual(expectedDate);
  });

  it('should change format date according to the browser language', () => {
    const expectedDate = '24.09.2020';
    const date = new Date(2020, 8, 24);
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const spyTranslocoService = spyOn(translocoService, 'getActiveLang').and.returnValue('de-CH');
    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const result = component.dateFormatter.formatter(date);

    expect(component.localizationLanguage).toEqual('de-CH');
    expect(spyTranslocoService).toHaveBeenCalled();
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

  it('should show busy spinner if the current status for the busy spinner is true', () => {
    const isBusySubject = new BehaviorSubject<boolean>(true);
    spyOnProperty(purchaseOrdersFacadeStub, 'busySpinnerStatus$').and.returnValue(isBusySubject.asObservable());

    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isBusy$).toBeTruthy();
  });

  it('should save the purchase order onSavePurchaseOrder', () => {
    const purchaseOrder: PurchaseOrder = {
      id: '111',
      poNumber: '1234',
      status: 'draft',
      supplier: 'Supplier 1',
      description: 'Description of the Purchase Order 1',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
    };
    const spy = spyOn(purchaseOrdersFacadeStub, 'savePurchaseOrder');

    component.onSavePurchaseOrder(purchaseOrder);

    expect(spy).toHaveBeenCalledWith(purchaseOrder);
  });

  it('should open the purchase orders side panel and set the selected Purchase Order to the given values', () => {
    component.isPurchaseOrdersPanelOpen = false;
    const expectedPurchaseOrder: PurchaseOrder = {
      id: 'test',
      poNumber: 'test',
      status: 'test',
      supplier: 'test',
      description: 'test',
      dateRequired: null,
      creationDate: null,
      internalNotes: 'test',
    };
    const receivedData = {
      data: expectedPurchaseOrder
    }

    component.openPurchaseOrdersPanelForEdit(receivedData);

    expect(component.isPurchaseOrdersPanelOpen).toBeTruthy();
    expect(component.selectedPurchaseOrder).toEqual(expectedPurchaseOrder);
  });

  it('should load sites if sites feature flag is present', () => {
    const purchaseOrdersStateService = TestBed.inject(StateService);
    const purchaseOrdersFacade = TestBed.inject(PurchaseOrdersFacade);
    const purchaseOrdersLoadSitesSpy = spyOn(purchaseOrdersFacade, 'loadSites');
    purchaseOrdersStateService.isFeatureSites$ = of(true);

    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(purchaseOrdersLoadSitesSpy).toHaveBeenCalledTimes(1);
  });

  it('should not load sites if sites feature flag is not present', () => {
    const purchaseOrdersStateService = TestBed.inject(StateService);
    const purchaseOrdersFacade = TestBed.inject(PurchaseOrdersFacade);
    const purchaseOrdersLoadSitesSpy = spyOn(purchaseOrdersFacade, 'loadSites');
    purchaseOrdersStateService.isFeatureSites$ = of(false);

    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(purchaseOrdersLoadSitesSpy).toHaveBeenCalledTimes(0);
  });

  it('should not set sites$ if sites feature flag is not present', () => {
    const purchaseOrdersStateService = TestBed.inject(StateService);
    purchaseOrdersStateService.isFeatureSites$ = of(false);

    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.sites$).toBeUndefined();
  });

  it('should set sites$ if sites feature flag is present', () => {
    const purchaseOrdersStateService = TestBed.inject(StateService);
    purchaseOrdersStateService.isFeatureSites$ = of(true);
    
    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    let result: Site[];
    component.sites$.subscribe((data) => {
      result = data;
    });

    expect(result).toEqual(sites);
  });
});
