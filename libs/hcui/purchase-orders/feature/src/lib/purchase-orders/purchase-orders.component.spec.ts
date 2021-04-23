import { Component, Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync, fakeAsync, tick } from '@angular/core/testing';
import { PurchaseOrder, PurchaseOrdersFacade } from '@hcworkspace/hcui/purchase-orders/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { PurchaseOrdersComponent } from './purchase-orders.component';
import { DxDataGridModule } from 'devextreme-angular';
import * as dialog from 'devextreme/ui/dialog';
import { StateService } from '../application-services/state.service';
import { Site } from '@hcworkspace/shared/sites/data-access';
import { Contact } from '@hcworkspace/shared/contacts/data-access';

import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';

describe('PurchaseOrdersComponent', () => {
  let component: PurchaseOrdersComponent;
  let fixture: ComponentFixture<PurchaseOrdersComponent>;
  let purchaseOrdersFacadeStub: PurchaseOrdersFacade;

  @Component({ selector: 'mep-purchase-orders-panel', template: '' })
  class PurchaseOrdersPanelStub {
    @Input() isPanelOpen = false;
    @Input() isSpinnerVisible;
    @Input() selectedPurchaseOrder = null;
    @Input() sites;
    @Input() contacts$;
  }
  @Directive({ selector: '[mepSpinner]' })
  class BusyStubDirective {
    @Input() mepSpinner;
    @Input() mepSpinnerSize;
    @Input() mepSpinnerPosition;
  }

  const contactMock: Contact = {
    id: '1',
    firstName: 'Alin',
    lastName: 'Mihai',
    email: 'alin.mihai@yahoo.com',
    phoneNumber: '88725493618',
    company: 'dev-rot',
    addressLine1: 'Test Address',
    addressLine2: '',
    city: 'City Test',
    stateProvince: '',
    postalCode: '8726',
    country: 'Country',
  };

  const siteMock: Site = {
    id: '123',
    name: '',
    addressLine1: 'testAddress1',
    addressLine2: 'testAddress2',
    city: 'testCity',
    stateProvince: 'testStateprovince',
    postalCode: 'testPostalCode',
    country: 'testCountry',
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
      externalNotes: 'External Notes',
      contact: contactMock,
      site: siteMock
    },
  ];

  purchaseOrdersFacadeStub = <any>{
    openSliderPanel() {},
    closeSliderPanel() {},
    get purchaseOrders$() {
      return of(purchaseOrders);
    },
    get busySpinnerStatus$() {
      return of();
    },
    savePurchaseOrder(purchaseOrder) {},
    get isPanelOpen$() {
      return of();
    },
    deletePurchaseOrder() {},
    loadSites() {},
    loadContacts() {},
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

  const contacts: Contact[] = [
    {
      id: '1',
      firstName: 'Alin',
      lastName: 'Mihai',
      email: 'alin.mihai@yahoo.com',
      phoneNumber: '',
      company: 'dev-rot',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    },
    {
      id: '2',
      firstName: 'Vlad',
      lastName: 'Alex',
      email: 'vlad.alex@yahoo.com',
      phoneNumber: '',
      company: 'dev-x2s',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    },
    {
      id: '3',
      firstName: 'Ana',
      lastName: 'Roman',
      email: 'ana.roman@yahoo.com',
      phoneNumber: '',
      company: 'dev-alt',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    },
  ];

  const stateServiceStub = <any>{
    get sites$() {
      return of(sites);
    },
    isfeatureContractManagement$: of(false),
    get contacts$() {
      return of(contacts);
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PurchaseOrdersComponent, PurchaseOrdersPanelStub, BusyStubDirective],
      imports: [TranslocoTestingModule, DxDataGridModule, RouterTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: PurchaseOrdersFacade, useValue: purchaseOrdersFacadeStub },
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
    spyOnProperty(purchaseOrdersFacadeStub, 'isPanelOpen$').and.returnValue(of(true));

    const expectedPurchaseOrder: PurchaseOrder = {
      id: '',
      poNumber: '',
      status: '',
      supplier: '',
      description: '',
      dateRequired: null,
      creationDate: null,
      internalNotes: '',
      externalNotes: '',
      contact: null,
      site: null
    };

    component.openPurchaseOrdersPanel();
    fixture.detectChanges();

    expect(component.isPanelOpen$).toBeTruthy();

    expect(component.selectedPurchaseOrder).toEqual(expectedPurchaseOrder);
  });

  it('should open the purchase order side panel', () => {
    spyOn(purchaseOrdersFacadeStub, 'openSliderPanel');
    component.openPurchaseOrdersPanel();
    expect(purchaseOrdersFacadeStub.openSliderPanel).toHaveBeenCalledTimes(1);
  });

  it('should close the purchase order side panel', () => {
    spyOn(purchaseOrdersFacadeStub, 'closeSliderPanel');
    component.closePurchaseOrdersPanel();
    expect(purchaseOrdersFacadeStub.closeSliderPanel).toHaveBeenCalledTimes(1);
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
      externalNotes: 'External Notes',
      contact: contactMock,
      site: siteMock
    };
    const spy = spyOn(purchaseOrdersFacadeStub, 'savePurchaseOrder');

    component.onSavePurchaseOrder(purchaseOrder);

    expect(spy).toHaveBeenCalledWith(purchaseOrder);
  });

  it('should open the purchase orders side panel and set the selected Purchase Order to the given values', () => {
    const isPanelOpenSubject = new BehaviorSubject<boolean>(true);
    spyOnProperty(purchaseOrdersFacadeStub, 'isPanelOpen$').and.returnValue(isPanelOpenSubject.asObservable());

    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;

    const expectedPurchaseOrder: PurchaseOrder = {
      id: 'test',
      poNumber: 'test',
      status: 'test',
      supplier: 'test',
      description: 'test',
      dateRequired: null,
      creationDate: null,
      internalNotes: 'test',
      externalNotes: 'External Notes',
      contact: contactMock,
      site: siteMock
    };
    const receivedData = {
      data: expectedPurchaseOrder,
    };

    component.openPurchaseOrdersPanelForEdit(receivedData);
    fixture.detectChanges();

    expect(component.isPanelOpen$).toBeTruthy();
    expect(component.selectedPurchaseOrder).toEqual(expectedPurchaseOrder);
  });

  describe('onDeletePurchaseOrder', () => {
    it('should remain on the same page when the cancel button from the delete pop-up is pressed', fakeAsync(() => {
      const purchaseOrders: PurchaseOrder[] = [
        {
          id: '1',
          poNumber: '1234',
          status: 'draft',
          supplier: 'Supplier 1',
          description: 'Description of the Purchase Order 1',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: new Date('2021-01-25T08:28:18.000Z'),
          internalNotes: 'Notes',
          externalNotes: 'External Notes',
          contact: contactMock,
          site: siteMock
        },
      ];

      spyOnProperty(purchaseOrdersFacadeStub, 'isPanelOpen$').and.returnValue(of(true));
      spyOnProperty(purchaseOrdersFacadeStub, 'purchaseOrders$').and.returnValue(of(purchaseOrders));
      fixture = TestBed.createComponent(PurchaseOrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
        show() {
          return Promise.resolve(false);
        },
      });
      spyOn(purchaseOrdersFacadeStub, 'closeSliderPanel');
      spyOn(purchaseOrdersFacadeStub, 'deletePurchaseOrder');
      component.onDeletePurchaseOrder(purchaseOrders[0].id);

      tick(1000);
      expect(confirmSpy).toHaveBeenCalled();
      expect(purchaseOrdersFacadeStub.closeSliderPanel).toHaveBeenCalledTimes(0);
      expect(purchaseOrdersFacadeStub.deletePurchaseOrder).toHaveBeenCalledTimes(0);
    }));

    it('should call deletePurchaseOrder on confirming delete action', fakeAsync(() => {
      const purchaseOrders: PurchaseOrder[] = [
        {
          id: '1',
          poNumber: '1234',
          status: 'draft',
          supplier: 'Supplier 1',
          description: 'Description of the Purchase Order 1',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: new Date('2021-01-25T08:28:18.000Z'),
          internalNotes: 'Notes',
          externalNotes: 'External Notes',
          contact: contactMock,
          site: siteMock
        },
        {
          id: '2',
          poNumber: '1234',
          status: 'draft',
          supplier: 'Supplier 2',
          description: 'Description of the Purchase Order 2',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: new Date('2021-01-25T08:28:18.000Z'),
          internalNotes: 'Notes',
          externalNotes: 'External Notes',
          contact: contactMock,
          site: siteMock
        },
      ];

      spyOnProperty(purchaseOrdersFacadeStub, 'isPanelOpen$').and.returnValue(of(true));
      spyOnProperty(purchaseOrdersFacadeStub, 'purchaseOrders$').and.returnValue(of(purchaseOrders));
      spyOn(purchaseOrdersFacadeStub, 'deletePurchaseOrder');
      fixture = TestBed.createComponent(PurchaseOrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
        show() {
          return Promise.resolve(true);
        },
      });

      component.onDeletePurchaseOrder(purchaseOrders[0].id);
      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
      expect(purchaseOrdersFacadeStub.deletePurchaseOrder).toHaveBeenCalledTimes(1);

      expect(purchaseOrdersFacadeStub.deletePurchaseOrder).toHaveBeenCalledWith(purchaseOrders[0].id);
    }));

    it('should dismiss the confirmation modal when cancel button is clicked', fakeAsync(() => {
      const purchaseOrders: PurchaseOrder[] = [
        {
          id: '1',
          poNumber: '1234',
          status: 'draft',
          supplier: 'Supplier 1',
          description: 'Description of the Purchase Order 1',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: new Date('2021-01-25T08:28:18.000Z'),
          internalNotes: 'Notes',
          externalNotes: 'External Notes',
          contact: contactMock,
          site: siteMock
        },
      ];

      spyOnProperty(purchaseOrdersFacadeStub, 'isPanelOpen$').and.returnValue(of(true));
      spyOnProperty(purchaseOrdersFacadeStub, 'purchaseOrders$').and.returnValue(of(purchaseOrders));
      const deltePurchaseOrderSpy = spyOn(purchaseOrdersFacadeStub, 'deletePurchaseOrder');

      const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

      spyOn(purchaseOrdersFacadeStub, 'closeSliderPanel');
      fixture = TestBed.createComponent(PurchaseOrdersComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();
      component.onDeletePurchaseOrder(purchaseOrders[0].id);

      const cancelButtonResult = confirmSpy.calls.first().args[0].buttons[0].onClick({});

      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
      expect(cancelButtonResult).toBeFalsy();
      expect(deltePurchaseOrderSpy).toHaveBeenCalledTimes(0);
    }));

    it('should delete the purchase order when click remove from dialog', fakeAsync(() => {
      const purchaseOrders: PurchaseOrder[] = [
        {
          id: '1',
          poNumber: '1234',
          status: 'draft',
          supplier: 'Supplier 1',
          description: 'Description of the Purchase Order 1',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: new Date('2021-01-25T08:28:18.000Z'),
          internalNotes: 'Notes',
          externalNotes: 'External Notes',
          contact: contactMock,
          site: siteMock
        },
      ];

      spyOnProperty(purchaseOrdersFacadeStub, 'isPanelOpen$').and.returnValue(of(true));
      spyOnProperty(purchaseOrdersFacadeStub, 'purchaseOrders$').and.returnValue(of(purchaseOrders));
      const deltePurchaseOrderSpy = spyOn(purchaseOrdersFacadeStub, 'deletePurchaseOrder');

      const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

      spyOn(purchaseOrdersFacadeStub, 'closeSliderPanel');
      fixture = TestBed.createComponent(PurchaseOrdersComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();
      component.onDeletePurchaseOrder(purchaseOrders[0].id);

      const deleteButtonResult = confirmSpy.calls.first().args[0].buttons[1].onClick({});

      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
      expect(deleteButtonResult).toBeTruthy();
    }));
  });

  it('should load sites if sites feature flag is present', () => {
    const purchaseOrdersStateService = TestBed.inject(StateService);
    const purchaseOrdersFacade = TestBed.inject(PurchaseOrdersFacade);
    const purchaseOrdersLoadSitesSpy = spyOn(purchaseOrdersFacade, 'loadSites');
    purchaseOrdersStateService.isfeatureContractManagement$ = of(true);

    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(purchaseOrdersLoadSitesSpy).toHaveBeenCalledTimes(1);
  });

  it('should not load sites if sites feature flag is not present', () => {
    const purchaseOrdersStateService = TestBed.inject(StateService);
    const purchaseOrdersFacade = TestBed.inject(PurchaseOrdersFacade);
    const purchaseOrdersLoadSitesSpy = spyOn(purchaseOrdersFacade, 'loadSites');
    purchaseOrdersStateService.isfeatureContractManagement$ = of(false);

    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(purchaseOrdersLoadSitesSpy).toHaveBeenCalledTimes(0);
  });

  it('should not set sites$ if sites feature flag is not present', () => {
    const purchaseOrdersStateService = TestBed.inject(StateService);
    purchaseOrdersStateService.isfeatureContractManagement$ = of(false);

    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.sites$).toBeUndefined();
  });

  it('should set sites$ if sites feature flag is present', () => {
    const purchaseOrdersStateService = TestBed.inject(StateService);
    purchaseOrdersStateService.isfeatureContractManagement$ = of(true);

    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    let result: Site[];
    component.sites$.subscribe((data) => {
      result = data;
    });

    expect(result).toEqual(sites);
  });

  it('should load contacts', () => {
    const purchaseOrdersFacade = TestBed.inject(PurchaseOrdersFacade);
    const purchaseOrdersLoadContactsSpy = spyOn<any>(purchaseOrdersFacade, 'loadContacts');

    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(purchaseOrdersLoadContactsSpy).toHaveBeenCalledTimes(1);
  });

  it('should set contacts$', () => {
    let result: Contact[];
    component.contacts$.subscribe((data) => {
      result = data;
    });

    expect(result).toEqual(contacts);
  });

  it('openPurchaseOrder should navigate to the purchase order details page when the panel is closed', () => {
    spyOnProperty(purchaseOrdersFacadeStub, 'isPanelOpen$').and.returnValue(of(false));
    const selectedId = '__test__';
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    const event = {
      data: { id: selectedId }
    };
    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.openPurchaseOrder(event);

    expect(router.navigate).toHaveBeenCalledWith(['purchaseorders/details'], { queryParams: { id: selectedId } });
  });

  it('openPurchaseOrder should not navigate to the purchase order details page when the panel is open', () => {
    spyOnProperty(purchaseOrdersFacadeStub, 'isPanelOpen$').and.returnValue(of(true));
    const selectedId = '__test__';
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    const event = {
      data: { id: selectedId }
    };
    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.openPurchaseOrder(event);

    expect(router.navigate).toHaveBeenCalledTimes(0);
  });

  it('editPurchaseOrder should change the selected purchase order when the panel is open', () => {
    spyOnProperty(purchaseOrdersFacadeStub, 'isPanelOpen$').and.returnValue(of(true));
    const purchaseOrderMock: PurchaseOrder =
    {
      id: '1',
      poNumber: '1234',
      status: 'draft',
      supplier: 'Supplier 1',
      description: 'Description of the Purchase Order 1',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
      externalNotes: 'External Notes',
      contact: contactMock,
      site: siteMock
    };
    const receivedData = {
      data:  purchaseOrderMock
    };
    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.editPurchaseOrder(receivedData);

    expect(component.selectedPurchaseOrder).toEqual(purchaseOrderMock);
  });

  it('editPurchaseOrder should not change the selected purchase order when the panel is closed', () => {
    spyOnProperty(purchaseOrdersFacadeStub, 'isPanelOpen$').and.returnValue(of(false));
    const expectedPurchaseOrder: PurchaseOrder =
    {
      id: '111',
      poNumber: '12345',
      status: 'confirmed',
      supplier: 'supp',
      description: '',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes for testing',
      externalNotes: 'External',
      contact: contactMock,
      site: siteMock
    };
    const purchaseOrderMock: PurchaseOrder =
    {
      id: '1',
      poNumber: '1234',
      status: 'draft',
      supplier: 'Supplier 1',
      description: 'Description of the Purchase Order 1',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
      externalNotes: 'External Notes',
      contact: contactMock,
      site: siteMock
    };
    const receivedData = {
      data:  purchaseOrderMock
    };

    fixture = TestBed.createComponent(PurchaseOrdersComponent);
    component = fixture.componentInstance;
    component.selectedPurchaseOrder = expectedPurchaseOrder;
    fixture.detectChanges();

    component.editPurchaseOrder(receivedData);

    expect(component.selectedPurchaseOrder).toEqual(expectedPurchaseOrder);
  });
});
