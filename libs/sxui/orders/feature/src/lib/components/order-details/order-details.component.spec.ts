import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockModule, MockService } from 'ng-mocks';

import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderDetailsComponent } from './order-details.component';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { DxCheckBoxComponent, DxCheckBoxModule, DxDateBoxModule, DxTooltipModule, DxSelectBoxModule, DxSelectBoxComponent } from 'devextreme-angular';
import { SharedContactsUiModule } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { DeliveryMethodEnum, ErpSync, OrderResponse, OrderStatusEnum, PhaseTypeEnum, ProgressStatusEnum } from '@hcworkspace/sxui/orders/model';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { By } from '@angular/platform-browser';
import { OrderStatusService } from '../../services/order-status.service';
import { StateService } from '../../application-services/state.service';
import { ProcurementProjectResponse } from '@hcworkspace/sxui/procurement-projects/model';
import { CivicAddress, CivicAddressComponent } from '@hcworkspace/shared/user-interface/mep-civic-address';
import { provideMockStore } from '@ngrx/store/testing';
import { RelationshipStatus, Paginated, RelationshipResponse, ContactResponse } from '@hcworkspace/shared/content/distributor/management/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('OrderDetailsComponent', () => {
  let component: OrderDetailsComponent;
  let fixture: ComponentFixture<OrderDetailsComponent>;
  let orderBehaviorSubject$: Subject<OrderResponse>;
  let isLoadOrderSuccessSubject$: Subject<any>;
  let selectedProjectBehaviorSubject$: Subject<ProcurementProjectResponse>;

  let mockEmptyAddress: CivicAddress
  let mockBillingAddress: CivicAddress;
  let mockDeliveryAddress: CivicAddress;
  let mockSameAddress: CivicAddress;
  let mockErp: ErpSync;
  let mockOrder: OrderResponse;
  let mockCustomOrder: OrderResponse;
  let mockSelectedProject: ProcurementProjectResponse;
  let mockRelaionships: Paginated<RelationshipResponse>;
  let mockContacts: Paginated<ContactResponse>;

  const currentDate = new Date();
  const futureDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1);

  function getTabValues(){
    return  [
      {
        active: true,
        id: 'orderDetailsTab',
      },
      {
        active: false,
        id: 'deliveryDetailsTab',
      },
    ]
  }

  beforeEach(waitForAsync(() => {
    mockEmptyAddress = {
      address1: "",
      address2: "",
      stateProvince: "",
      city: "",
      postalCode: "",
      country: ""
    } as CivicAddress;

     mockBillingAddress = {
      address1: "billing-address-1",
      address2: "billing-address-2",
      stateProvince: "billing-state",
      city: "billing-city",
      postalCode: "billing-postalCode",
      country: "billing-country"
    } as CivicAddress;

     mockDeliveryAddress = {
      address1: "delivery-address-1",
      address2: "delivery-address-2",
      stateProvince: "delivery-state",
      city: "delivery-city",
      postalCode: "delivery-postalCode",
      country: "delivery-country"
    } as CivicAddress;

     mockSameAddress = {
      address1: "address-1",
      address2: "address-2",
      stateProvince: "state",
      city: "city",
      postalCode: "postalCode",
      country: "country"
    } as CivicAddress;

     mockErp = {
      status: { value: ProgressStatusEnum.Completed },
      vendorCode: "vendorCode",
      glCode: "glCode",
      erpJobCode: "erpJobCode",
      syncDateTime: new Date()
    } as ErpSync;

    mockOrder = {
    accountNumber: 'account-no-1',
    billing: mockBillingAddress,
    bomName: 'bom-name-1',
    contactEmails: ['contact-email-1'],
    erpSync: mockErp,
    id: 'id-1',
    internalNotes: 'internal-notes-1',
    isDigital: false,
    isEmailToSupplier: false,
    projectName: 'project-name-1',
    projectId: 'project-id-1',
    number: 'purchase-order-no-1',
    requiredByDate: futureDate,
    delivery: mockDeliveryAddress,
    status: { value: OrderStatusEnum.Ordered },
    supplierId: 'supplier-id',
    supplierName: 'supplier-name-1',
    totalCost: 1000,
    totalQuantity: 10,
    lastModified: new Date(),
    deliveryMethod: DeliveryMethodEnum.Delivery
   } as OrderResponse;

    mockCustomOrder = {
    accountNumber: 'account-no-1',
    billing: mockBillingAddress,
    bomName: 'bom-name-1',
    contactEmails: ['contact-email-1'],
    erpSync: mockErp,
    id: 'id-1',
    internalNotes: 'internal-notes-1',
    projectName: 'project-name-1',
    projectId: 'project-id-1',
    number: 'purchase-order-no-1',
    requiredByDate: futureDate,
    delivery: mockDeliveryAddress,
    status: { value: OrderStatusEnum.Ordered },
   } as OrderResponse;

     mockSelectedProject = {
      id: "id",
      name: "name",
      rootId: "rootId",
      procurement: {
        erpJobCode: "erpJobCode",
        estimator: "estimator",
        projectManager: "projectManager",
        accountProjectId: "accountProjectId",
        internalProjectId: "internalProjectId",
        suppliers: []
      }
    } as ProcurementProjectResponse

    mockRelaionships = {
      items: [
        {
          id: '1',
          distributor: {
            id: 'distributor-id-1',
            name: 'Distributor one',
            url: 'url-test'
          },
          status: RelationshipStatus.Approved,
          erpVendorCode: '1234'
        },
        {
          id: '2',
          distributor: {
            id: 'distributor-id-2',
            name: 'Distributor two',
            url: 'url-test'
          },
          status: RelationshipStatus.Approved
        }
      ],
      totalItems: 2,
      totalPages: 1,
      itemCount: 2,
      pageNumber: 1,
      pageSize: 25
    } as Paginated<RelationshipResponse>

    mockContacts = {
      itemCount: 1,
      items: [
        {
          id: 'contact-1',
          relationshipId: 'relationshipId-1',
          email: 'email-1',
        },
        {
          id: 'contact-2',
          relationshipId: 'relationshipId-2',
          email: 'email-2',
        },
      ] as ContactResponse[],
      pageNumber: 1,
      pageSize: 1,
      totalItems: 1,
      totalPages: 1,
    } as Paginated<ContactResponse>;

    const ordersTranslocoLoadServiceStub = MockService(OrdersTranslocoLoadService, {
      isTranslationLoaded$: of(true),
    });

    const ordersFacadeStub = MockService(OrdersFacade, {
      order$: EMPTY,
      isLoadOrderSuccess$: EMPTY,
      isSaveOrderSuccess$: EMPTY,
      isSendOrderSuccess$: EMPTY,
    });

    const orderStatusServiceStub = MockService(OrderStatusService, {
      getOrderStatuses() {
        return [
          { key: OrderStatusEnum.Draft, translation: 'Draft' },
          { key: OrderStatusEnum.Submitted, translation: 'Submitted' },
          { key: OrderStatusEnum.Ordered, translation: 'Ordered' },
          { key: OrderStatusEnum.Declined, translation: 'Declined' },
          { key: OrderStatusEnum.ChangesPending, translation: 'ChangesPending' },
          { key: OrderStatusEnum.Resubmitted, translation: 'Resubmitted' },
        ];
      },
    });

    const stateServiceStub = MockService(StateService, {
      isSendToERPEnabled$: EMPTY,
      selectedProject$: EMPTY,
      relationships$: EMPTY,
      contacts$: EMPTY,
      getProject: () => mockSelectedProject,
      selectProject: () => {},
      loadRelationships:() => {},
      loadContacts: () => {}
    });

    TestBed.configureTestingModule({
      declarations: [OrderDetailsComponent, MockComponent(CivicAddressComponent)],
      imports: [
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),
        MockModule(NgSelectModule),
        MockModule(DxCheckBoxModule),
        MockModule(DxDateBoxModule),
        MockModule(SharedContactsUiModule),
        MockModule(DxTooltipModule),
        MockModule(DxSelectBoxModule)
      ],
      providers: [
        { provide: OrdersTranslocoLoadService, useFactory: () => ordersTranslocoLoadServiceStub },
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: OrderStatusService, useFactory: () => orderStatusServiceStub },
        provideMockStore({})
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    orderBehaviorSubject$ = new Subject<OrderResponse>();
    isLoadOrderSuccessSubject$ = new Subject();

    const ordersFacade = TestBed.inject(OrdersFacade);
    ordersFacade.order$ = orderBehaviorSubject$.asObservable();
    ordersFacade.isLoadOrderSuccess$ = isLoadOrderSuccessSubject$.asObservable();

    selectedProjectBehaviorSubject$ = new Subject<ProcurementProjectResponse>();
    const stateService = TestBed.inject(StateService);
    stateService.selectedProject$ = selectedProjectBehaviorSubject$.asObservable();
    stateService.contacts$ = of(mockContacts);

    fixture = TestBed.createComponent(OrderDetailsComponent);
    component = fixture.componentInstance;
    component.deliveryMethods = [];
    component.tabs = getTabValues();
    fixture.detectChanges();
    orderBehaviorSubject$.next(mockOrder);
    selectedProjectBehaviorSubject$.next(mockSelectedProject)
    isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.internalNotesControl).toBeTruthy();
    expect(component.isEmailToSupplierControl).toBeTruthy();
  });

  it('should return undefined controls when order form is not defined', () => {
    component.orderForm = undefined;

    expect(component.internalNotesControl).toBeUndefined();
    expect(component.isEmailToSupplierControl).toBeUndefined();
  });

  it('should populate tabs array when order/quote has been loaded successfully', () => {
    isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });

    expect(component.tabs.length).toEqual(2);
    expect(component['setupTabsCompleted']).toBeTrue();
  });

  [true, false].forEach((isQuote) =>
  it(`should have the first tab named ${isQuote ? 'QUOTE DETAILS' : 'ORDER DETAILS'}`, () => {
    fixture = TestBed.createComponent(OrderDetailsComponent);
    const transloco = TestBed.inject(TranslocoService);

    const translationMap = new Map<string, string>([
      ['orders.quoteDetailsTab', 'QUOTE DETAILS'],
      ['orders.orderDetailsTab', 'ORDER DETAILS'],
    ]);

    spyOn(transloco, 'translate').and.callFake((key: string) => {
      return translationMap.get(key) || key as any;
    });
    component = fixture.componentInstance;
    component.isQuote = isQuote;
    component.tabs = getTabValues();
    fixture.detectChanges();
    isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
    component.setupTabs();

    expect(component.tabs[0].label).toEqual(isQuote ? 'QUOTE DETAILS' : 'ORDER DETAILS');
  }));

  it('onSelectedContactsChange() should update order form with extracted emails', () => {
    const contacts = <any>[{ email: 'abc@yahoo.com' }, { email: 'def@yahoo.com' }];

    component.onSelectedContactsChange(contacts);

    expect(component.orderForm.get('contactEmails').value).toEqual(contacts.map((c) => c.email));
  });

  it('should mark as dirty when contacts selection changed', () => {
    spyOn(component.orderForm.get('contactEmails'), 'markAsDirty');
    const contacts = <any>[{ email: 'abc@yahoo.com' }, { email: 'def@yahoo.com' }];

    component.onSelectedContactsChange(contacts);

    expect(component.orderForm.get('contactEmails').markAsDirty).toHaveBeenCalled();
  });

  it('should update form after order details have been received', () => {
    component.orderForm.patchValue = jasmine.createSpy('patchValue');

    orderBehaviorSubject$.next({
      accountNumber: 'account-no-1',
      billing: {
        address1: 'address-1'
      } as CivicAddress,
      bomId: 'bom-id-1',
      bomName: 'bom-name-1',
      contactEmails: ['contact-email-1'],
      id: 'id-1',
      internalNotes: 'internal-notes-1',
      isDigital: false,
      isEmailToSupplier: false,
      projectName: 'project-name-1',
      projectId: 'project-id-1',
      number: 'purchase-order-no-1',
      requiredByDate: futureDate,
      erpSync: mockErp,
      status: { value: OrderStatusEnum.Draft },
      supplierId: 'supplierId',
      supplierName: 'supplier-name-1',
      totalCost: 1000,
      totalQuantity: 10,
      delivery: {
        address1: 'address-1'
      } as CivicAddress,
      lastModified: new Date(),
      phaseType: "Order",
      deliveryMethod: DeliveryMethodEnum.Delivery
    });

    selectedProjectBehaviorSubject$.next({
      id: "id",
      name: "name",
      rootId: "rootId",
      procurement: {
        erpJobCode: "erpJobCode",
        estimator: "estimator",
        projectManager: "projectManager",
        accountProjectId: "accountProjectId",
        internalProjectId: "internalProjectId",
        suppliers: []
      }
    })

    expect(component.orderForm.patchValue).toHaveBeenCalledWith(
      {
        status: OrderStatusEnum.Draft,
        isEmailToSupplier: false,
        contactEmails: ['contact-email-1'],
        requiredByDate: futureDate,
        internalNotes: 'internal-notes-1',
        erpJobCode: 'erpJobCode',
        glCode: 'glCode',
        vendorCode: undefined,
        supplier: 'supplier-name-1',
        deliveryMethod: DeliveryMethodEnum.Delivery
      },
      jasmine.anything()
    );
  });

  [
    null,
    '',
    undefined
  ].forEach((erpJobCode) =>
  it('should update the erpJobCode value from form with the erpJobCod from project procurement', () => {
    const fixture = TestBed.createComponent(OrderDetailsComponent);
    const component = fixture.componentInstance;

    component.tabs = getTabValues();

    fixture.detectChanges();

    mockOrder.erpSync = {
      erpJobCode: erpJobCode
    } as ErpSync;

    orderBehaviorSubject$.next(mockOrder);
    isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
    selectedProjectBehaviorSubject$.next({
      id: "id",
      name: "name",
      rootId: "rootId",
      procurement: {
        erpJobCode: "erpJobCode",
        estimator: "estimator",
        projectManager: "projectManager",
        accountProjectId: "accountProjectId",
        internalProjectId: "internalProjectId",
        suppliers: []
      }
    })

    expect(component.erpJobCode).toEqual('erpJobCode');
  }));

  it('should update the erpJobCode value from form with the erpJobCode from database', () => {
    const fixture = TestBed.createComponent(OrderDetailsComponent);
    const component = fixture.componentInstance;

    component.tabs = getTabValues();

    fixture.detectChanges();

    mockOrder.erpSync = {
      erpJobCode: '1234'
    } as ErpSync;

    orderBehaviorSubject$.next(mockOrder);
    isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });

    expect(component.erpJobCode).toEqual('1234');
  });

  it('should show status as label for digital orders', () => {
    const orderSubject = new Subject<OrderResponse>();
    const ordersFacade = TestBed.inject(OrdersFacade);
    ordersFacade.order$ = orderSubject.asObservable();

    fixture = TestBed.createComponent(OrderDetailsComponent);
    component = fixture.componentInstance;

    component.tabs = getTabValues();

    fixture.detectChanges();

    component.erpJobCode = mockOrder.erpSync.erpJobCode;
    spyOn(fixture.componentInstance.orderForm, 'patchValue');

    isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
    orderSubject.next({
      accountNumber: 'account-no-2',
      billing: {
        address1: 'address-1'
      } as CivicAddress,
      bomName: 'bom-name-1',
      bomId: 'bom-id-1',
      contactEmails: ['contact-email-2'],
      id: 'id-1',
      internalNotes: 'internal-notes-2',
      isEmailToSupplier: false,
      projectName: 'project-name-1',
      projectId: 'project-id-1',
      number: 'purchase-order-no-2',
      requiredByDate: futureDate,
      erpSync: mockErp,
      delivery: {
        address1: 'address-1'
      } as CivicAddress,
      status: { value: OrderStatusEnum.Draft },
      supplierId: 'supplierId',
      supplierName: 'Trimble Dev Testing - Distributor 4',
      totalCost: 1000,
      totalQuantity: 10,
      isDigital: true,
      lastModified: new Date(),
      phaseType: "Order",
      deliveryMethod: DeliveryMethodEnum.Delivery
    });

    const statusElement = fixture.debugElement.query(By.css('.order-field-value'));
    expect(statusElement).toBeDefined();

    expect(fixture.componentInstance.orderForm.patchValue).toHaveBeenCalledWith(
      {
        status: OrderStatusEnum.Draft,
        isEmailToSupplier: false,
        contactEmails: ['contact-email-2'],
        requiredByDate: futureDate,
        internalNotes: 'internal-notes-2',
        erpJobCode: 'erpJobCode',
        glCode: 'glCode',
        vendorCode: undefined,
        supplier: 'Trimble Dev Testing - Distributor 4',
        deliveryMethod: DeliveryMethodEnum.Delivery
      },
      jasmine.anything()
    );
  });

  it('should show status as combo for non-digital orders', () => {
    const orderSubject = new Subject<OrderResponse>();
    const ordersFacade = TestBed.inject(OrdersFacade);
    ordersFacade.order$ = orderSubject.asObservable();

    fixture = TestBed.createComponent(OrderDetailsComponent);
    component = fixture.componentInstance;

    component.tabs = getTabValues();

    fixture.detectChanges();

    component.erpJobCode = mockOrder.erpSync.erpJobCode;
    spyOn(fixture.componentInstance.orderForm, 'patchValue');

    isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
    orderSubject.next({
      accountNumber: 'account-no-3',
      billing: {
        address1: 'address-1'
      } as CivicAddress,
      bomId: 'bom-id-1',
      bomName: 'bom-name-1',
      contactEmails: ['contact-email-3'],
      id: 'id-1',
      internalNotes: 'internal-notes-3',
      isEmailToSupplier: false,
      projectName: 'project-name-1',
      projectId: 'project-id-1',
      number: 'purchase-order-no-3',
      requiredByDate: futureDate,
      erpSync: mockErp,
      delivery: {
        address1: 'address-1'
      } as CivicAddress,
      status: { value: OrderStatusEnum.Draft },
      supplierId: 'supplierId',
      supplierName: 'Trimble Dev Testing - Distributor 3',
      totalCost: 1000,
      totalQuantity: 10,
      isDigital: false,
      lastModified: new Date(),
      phaseType: "Order",
      deliveryMethod: DeliveryMethodEnum.Pickup
    });

    const statusElement = fixture.debugElement.query(By.css('#dropDownOrderStatus'));
    expect(statusElement).toBeDefined();

    expect(fixture.componentInstance.orderForm.patchValue).toHaveBeenCalledWith(
      {
        status: OrderStatusEnum.Draft,
        isEmailToSupplier: false,
        contactEmails: ['contact-email-3'],
        requiredByDate: futureDate,
        internalNotes: 'internal-notes-3',
        erpJobCode: 'erpJobCode',
        glCode: 'glCode',
        vendorCode: undefined,
        supplier: 'Trimble Dev Testing - Distributor 3',
        deliveryMethod: DeliveryMethodEnum.Pickup
      },
      jasmine.anything()
    );
  });

  it('should disable status after order is loaded if quote is draft and supplier is empty', fakeAsync(() => {
    const orderSubject = new Subject<OrderResponse>();
    const ordersFacade = TestBed.inject(OrdersFacade);
    const stateService = TestBed.inject(StateService);

    ordersFacade.order$ = orderSubject.asObservable();
    spyOn(stateService, 'loadRelationships');
    stateService.relationships$ = of(mockRelaionships);

    fixture = TestBed.createComponent(OrderDetailsComponent);
    component = fixture.componentInstance;

    component.tabs = getTabValues();

    fixture.detectChanges();

    component.isQuote = true;
    component.isDraft = true;
    component.supplierControl.setValue(null);

    isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
    tick(100);

    expect(component.isStatusDisabled).toBeTruthy();
  }));

  it('should emit order details changed event when the form is changed and is not pristine', () => {
    const statusChangeSpy = spyOn(component.detailsChanged, 'emit');

    component.orderForm.markAsDirty();
    component.internalNotesControl.setValue('x');

    expect(statusChangeSpy).toHaveBeenCalled();
  });

  it('should NOT emit order details changed event when the form is changed but is pristine', () => {
    const statusChangeSpy = spyOn(component.detailsChanged, 'emit');

    component.internalNotesControl.setValue('x');

    expect(statusChangeSpy).not.toHaveBeenCalled();
  });

  describe('On email to supplier check change', () => {
    it('should reset submitted as false', () => {
      component.isSendSubmitted = true;

      const emailToSupplier = fixture.debugElement
        .query(By.css('#emailOrderToSupplierCheckbox'))
        .injector.get(DxCheckBoxComponent);
      emailToSupplier.onValueChanged.emit({ value: false, 'component': null, 'element': null });

      expect(component.isSendSubmitted).toBeFalsy();
    });

    it('should validate contact emails', () => {
      spyOn(component.contactEmailsControl, 'updateValueAndValidity');

      const emailToSupplier = fixture.debugElement
        .query(By.css('#emailOrderToSupplierCheckbox'))
        .injector.get(DxCheckBoxComponent);
      emailToSupplier.onValueChanged.emit({ value: false, 'component': null, 'element': null });

      expect(component.contactEmailsControl.updateValueAndValidity).toHaveBeenCalled();
    });

    it('should validate required by date', () => {
      spyOn(component.requiredByDateControl, 'updateValueAndValidity');

      const emailToSupplier = fixture.debugElement
        .query(By.css('#emailOrderToSupplierCheckbox'))
        .injector.get(DxCheckBoxComponent);
      emailToSupplier.onValueChanged.emit({ value: false, 'component': null, 'element': null });

      expect(component.requiredByDateControl.updateValueAndValidity).toHaveBeenCalled();
    });

    it('should validate supplier', () => {
      spyOn(component.supplierControl, 'updateValueAndValidity');

      const emailToSupplier = fixture.debugElement
        .query(By.css('#emailOrderToSupplierCheckbox'))
        .injector.get(DxCheckBoxComponent);
      emailToSupplier.onValueChanged.emit({ value: false, 'component': null, 'element': null });

      expect(component.supplierControl.updateValueAndValidity).toHaveBeenCalled();
    });
  });

  describe('On Supplier Changed', () => {
    it('should disable status dropdown when quote is draft and supplier is empty', () => {
      component.isDraft = true;
      component.isQuote = true;

      fixture.detectChanges();

      const supplierComponent = fixture.debugElement.query(By.directive(DxSelectBoxComponent)).injector.get(DxSelectBoxComponent);
      supplierComponent.onValueChanged.emit({value: null, 'component': null, 'element': null });

      expect(component.isStatusDisabled).toBeTruthy();
    });

    it('should enable status when supplier is not epmty and quote is draft', () => {
      component.isDraft = true;
      component.isQuote = true;

      fixture.detectChanges();

      const supplierComponent = fixture.debugElement.query(By.directive(DxSelectBoxComponent)).injector.get(DxSelectBoxComponent);
      supplierComponent.onValueChanged.emit({value: '1', 'component': null, 'element': null });

      expect(component.isStatusDisabled).toBeFalsy();
    });
  });

  describe('On status change', () => {
    it('should reset submitted as false', () => {
      component.isSendSubmitted = true;

      const statusComponent = fixture.debugElement.query(By.css('#dropDownOrderStatus')).injector.get(NgSelectComponent);
      statusComponent.changeEvent.emit({});

      expect(component.isSendSubmitted).toBeFalsy();
    });

    it('should reset sync submitted as false', () => {
      component.isSyncSubmitted = true;

      const statusComponent = fixture.debugElement.query(By.css('#dropDownOrderStatus')).injector.get(NgSelectComponent);
      statusComponent.changeEvent.emit({});

      expect(component.isSyncSubmitted).toBeFalsy();
    });

    it('should validate contact emails', () => {
      spyOn(component.contactEmailsControl, 'updateValueAndValidity');

      const statusComponent = fixture.debugElement.query(By.css('#dropDownOrderStatus')).injector.get(NgSelectComponent);
      statusComponent.changeEvent.emit({});

      expect(component.contactEmailsControl.updateValueAndValidity).toHaveBeenCalled();
    });

    it('should validate required by date', () => {
      spyOn(component.requiredByDateControl, 'updateValueAndValidity');

      const statusComponent = fixture.debugElement.query(By.css('#dropDownOrderStatus')).injector.get(NgSelectComponent);
      statusComponent.changeEvent.emit({});

      expect(component.requiredByDateControl.updateValueAndValidity).toHaveBeenCalled();
    });

    it('should validate erp job code', () => {
      spyOn(component.erpJobCodeControl, 'updateValueAndValidity');

      const statusComponent = fixture.debugElement.query(By.css('#dropDownOrderStatus')).injector.get(NgSelectComponent);
      statusComponent.changeEvent.emit({});

      expect(component.erpJobCodeControl.updateValueAndValidity).toHaveBeenCalled();
    });

    it('should validate gl code', () => {
      spyOn(component.glCodeControl, 'updateValueAndValidity');

      const statusComponent = fixture.debugElement.query(By.css('#dropDownOrderStatus')).injector.get(NgSelectComponent);
      statusComponent.changeEvent.emit({});

      expect(component.glCodeControl.updateValueAndValidity).toHaveBeenCalled();
    });

    it('should validate vendor code', () => {
      spyOn(component.vendorCodeControl, 'updateValueAndValidity');

      const statusComponent = fixture.debugElement.query(By.css('#dropDownOrderStatus')).injector.get(NgSelectComponent);
      statusComponent.changeEvent.emit({});

      expect(component.vendorCodeControl.updateValueAndValidity).toHaveBeenCalled();
    });

    it('should emit sync order validation changed', () => {
      spyOn(component.syncOrderValidationChnaged, 'emit');

      const statusComponent = fixture.debugElement.query(By.css('#dropDownOrderStatus')).injector.get(NgSelectComponent);
      statusComponent.changeEvent.emit({});

      expect(component.syncOrderValidationChnaged.emit).toHaveBeenCalledWith(false);
    });
  });

  describe('Form Pristine', () => {
    let orderSubject$;
    let projectSubject$;
    let saveOrderSuccess$;
    let sendOrderSuccess$;
    beforeEach(() => {
      saveOrderSuccess$ = new Subject();
      sendOrderSuccess$ = new Subject();
      orderSubject$ = new BehaviorSubject(mockOrder);
      orderBehaviorSubject$ = new Subject<OrderResponse>();
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = orderSubject$.asObservable();
      ordersFacade.isSaveOrderSuccess$ = saveOrderSuccess$.asObservable();
      ordersFacade.isSendOrderSuccess$ = sendOrderSuccess$.asObservable();

      projectSubject$ = new BehaviorSubject(mockSelectedProject);
      selectedProjectBehaviorSubject$ = new Subject<ProcurementProjectResponse>();
      const stateService = TestBed.inject(StateService);
      stateService.selectedProject$ = projectSubject$.asObservable();

      fixture = TestBed.createComponent(OrderDetailsComponent);
      component = fixture.componentInstance;

      component.tabs = getTabValues();

      fixture.detectChanges();

      orderBehaviorSubject$.next(mockOrder);
      selectedProjectBehaviorSubject$.next(mockSelectedProject);
    });

    it('should set submitted as false when order is changed', () => {
      component.isSendSubmitted = true;

      orderSubject$.next({ ...mockOrder, id: '2' });

      expect(component.isSendSubmitted).toBeFalsy();
    });

    it('should order form as pristine when order is changed', () => {
      spyOn(component.orderForm, 'markAsPristine');

      orderSubject$.next({ ...mockOrder, id: '2' });

      expect(component.orderForm.markAsPristine).toHaveBeenCalled();
    });

    it('should set submitted as false when save order got success', () => {
      component.isSendSubmitted = true;

      saveOrderSuccess$.next({});

      expect(component.isSendSubmitted).toBeFalsy();
    });

    it('should populate deliveryMethods array with correct translations', () => {
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const component = fixture.componentInstance;
      const transloco = TestBed.inject(TranslocoService);

      const translationMap = new Map<string, string>([
        ['orders.delivery', 'Delivery'],
        ['orders.pickup', 'Pickup'],
      ]);

      component.tabs = getTabValues();


      spyOn(transloco, 'translate').and.callFake((key: string) => {
        return translationMap.get(key) || key as any;
      });

      fixture.detectChanges();
      const deliveryMethods = component.deliveryMethods;

      expect(deliveryMethods.length).toBe(2);
      expect(deliveryMethods[0]).toBe('Delivery');
      expect(deliveryMethods[1]).toBe('Pickup');
    });

    it('should order form as pristine when save order got success', () => {
      spyOn(component.orderForm, 'markAsPristine');

      saveOrderSuccess$.next({});

      expect(component.orderForm.markAsPristine).toHaveBeenCalled();
    });

    it('should emit the saveBillingAddressEvent', () => {
      let orderSubject$ = new BehaviorSubject(mockOrder);
      let fixture = TestBed.createComponent(OrderDetailsComponent);
      let component = fixture.componentInstance;

      component.tabs = getTabValues();


      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = orderSubject$.asObservable();

      fixture.detectChanges();
      isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
      fixture.detectChanges();

      const spy = spyOn(component.saveBillingAddressEvent, 'emit').and.callThrough();
      component.saveOrder();

      expect(spy).toHaveBeenCalled();
    });

    it('should emit the saveDeliveryAddressEvent', () => {
      let order: OrderResponse = mockOrder;
      let orderSubject$ = new BehaviorSubject(order);
      let fixture = TestBed.createComponent(OrderDetailsComponent);
      let component = fixture.componentInstance;

      component.tabs = getTabValues();


      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = orderSubject$.asObservable();

      fixture.detectChanges();
      isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
      fixture.detectChanges();

      const spy = spyOn(component.saveDeliveryAddressEvent, 'emit').and.callThrough();
      component.saveOrder();

      expect(spy).toHaveBeenCalled();
    });

    it('should set isBillingValid to true when billing address is empty and user wants to save order', () => {
      mockOrder.billing = mockEmptyAddress;
      let order: OrderResponse = mockOrder;
      let orderSubject$ = new BehaviorSubject(order);
      let fixture = TestBed.createComponent(OrderDetailsComponent);
      let component = fixture.componentInstance;

      component.tabs = getTabValues();


      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = orderSubject$.asObservable();

      fixture.detectChanges();
      isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
      fixture.detectChanges();

      spyOn(component.saveBillingAddressEvent, 'emit').and.callThrough();
      component.saveOrder();

      expect(component.isBillingValid).toEqual(true);
    });

    it('should set isDeliveryValid to true when delivary address is empty and user wants to save order', () => {
      mockOrder.delivery = mockEmptyAddress;
      let order: OrderResponse = mockOrder;
      let orderSubject$ = new BehaviorSubject(order);
      let fixture = TestBed.createComponent(OrderDetailsComponent);
      let component = fixture.componentInstance;

      component.tabs = getTabValues();

      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = orderSubject$.asObservable();

      fixture.detectChanges();
      isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
      fixture.detectChanges();

      spyOn(component.saveDeliveryAddressEvent, 'emit').and.callThrough();
      component.saveOrder();

      expect(component.isDeliveryValid).toEqual(true);
    });

    it('should set isBillingValid/isDeliveryValid to true when billing/shipping address are valid', () => {
      let order: OrderResponse = {
        billing: mockBillingAddress,
        delivery: mockDeliveryAddress,
      } as OrderResponse;

      let fixture = TestBed.createComponent(OrderDetailsComponent);
      let component = fixture.componentInstance;

      component.tabs = getTabValues();


      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of(order);

      fixture.detectChanges();
      isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
      fixture.detectChanges();
      spyOn(component.saveBillingAddressEvent, 'emit').and.callThrough();
      spyOn(component.saveDeliveryAddressEvent, 'emit').and.callThrough();

      component.saveOrder();

      expect(component.isBillingValid).toEqual(true);
      expect(component.isDeliveryValid).toEqual(true);
    });

    it('should set submitted as false when send order got success', () => {
      component.isSendSubmitted = true;

      sendOrderSuccess$.next({});

      expect(component.isSendSubmitted).toBeFalsy();
    });

    it('should order form as pristine when send order got success', () => {
      spyOn(component.orderForm, 'markAsPristine');

      sendOrderSuccess$.next({});

      expect(component.orderForm.markAsPristine).toHaveBeenCalled();
    });
  });

  [
    {
      status: OrderStatusEnum.Draft,
      isEmailToSupplier: false,
      contactEmails: [],
      requiredByDate: null,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: 'supplier',
      valid: true
    },
    {
      status: OrderStatusEnum.Draft,
      isEmailToSupplier: true,
      contactEmails: ['a@test.com'],
      requiredByDate: null,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: 'supplier',
      valid: false
    },
    {
      status: OrderStatusEnum.Draft,
      isEmailToSupplier: false,
      contactEmails: ['a@test.com'],
      requiredByDate: futureDate,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: 'supplier',
      valid: true
    },
    {
      status: OrderStatusEnum.Submitted,
      isEmailToSupplier: true,
      contactEmails: [],
      requiredByDate: null,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: 'supplier',
      valid: false
    },
    {
      status: OrderStatusEnum.Submitted,
      isEmailToSupplier: false,
      contactEmails: ['a@test.com'],
      requiredByDate: null,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: 'supplier',
      valid: false
    },
    {
      status: OrderStatusEnum.Submitted,
      isEmailToSupplier: false,
      contactEmails: ['a@test.com'],
      requiredByDate: futureDate,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: 'supplier',
      valid: true
    },
    {
      status: OrderStatusEnum.Submitted,
      isEmailToSupplier: false,
      contactEmails: ['a@test.com'],
      requiredByDate: null,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: 'supplier',
      valid: false
    },
    {
      status: OrderStatusEnum.Submitted,
      isEmailToSupplier: true,
      contactEmails: ['a@test.com'],
      requiredByDate: futureDate,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: 'supplier',
      valid: true
    },
    {
      status: OrderStatusEnum.Submitted,
      isEmailToSupplier: true,
      contactEmails: ['a@test.com'],
      requiredByDate: futureDate,
      glCode: 'glCode-test',
      vendorCode: 'vendorCode-test',
      erpJobCode: 'erpJobCode-test',
      supplier: 'supplier',
      valid: true
    },
    {
      status: OrderStatusEnum.Declined,
      isEmailToSupplier: true,
      contactEmails: [],
      requiredByDate: null,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: 'supplier',
      valid: false
    },
    {
      status: OrderStatusEnum.Declined,
      isEmailToSupplier: false,
      contactEmails: ['a@test.com'],
      requiredByDate: null,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: null,
      valid: false
    },
    {
      status: OrderStatusEnum.Declined,
      isEmailToSupplier: false,
      contactEmails: ['a@test.com'],
      requiredByDate: futureDate,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: null,
      valid: true
    },
    {
      status: OrderStatusEnum.Declined,
      isEmailToSupplier: false,
      contactEmails: ['a@test.com'],
      requiredByDate: null,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: null,
      valid: false
    },
    {
      status: OrderStatusEnum.Declined,
      isEmailToSupplier: true,
      contactEmails: ['a@test.com'],
      requiredByDate: futureDate,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: null,
      valid: true
    },
    {
      status: OrderStatusEnum.Declined,
      isEmailToSupplier: true,
      contactEmails: ['a@test.com'],
      requiredByDate: futureDate,
      glCode: 'glCode-test',
      vendorCode: 'vendorCode-test',
      erpJobCode: 'erpJobCode-test',
      supplier: null,
      valid: true
    },
    {
      status: OrderStatusEnum.Ordered,
      isEmailToSupplier: true,
      contactEmails: [],
      requiredByDate: null,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: null,
      valid: false
    },
    {
      status: OrderStatusEnum.Ordered,
      isEmailToSupplier: false,
      contactEmails: ['a@test.com'],
      requiredByDate: null,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: null,
      valid: false
    },
    {
      status: OrderStatusEnum.Ordered,
      isEmailToSupplier: false,
      contactEmails: ['a@test.com'],
      requiredByDate: futureDate,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: null,
      valid: true
    },
    {
      status: OrderStatusEnum.Ordered,
      isEmailToSupplier: false,
      contactEmails: ['a@test.com'],
      requiredByDate: null,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: null,
      valid: false
    },
    {
      status: OrderStatusEnum.Ordered,
      isEmailToSupplier: true,
      contactEmails: ['a@test.com'],
      requiredByDate: futureDate,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
      supplier: null,
      valid: true
    },
    {
      status: OrderStatusEnum.Ordered,
      isEmailToSupplier: true,
      contactEmails: ['a@test.com'],
      requiredByDate: futureDate,
      glCode: 'glCode-test',
      vendorCode: 'vendorCode-test',
      erpJobCode: 'erpJobCode-test',
      supplier: null,
      valid: true
    },
    {
      status: OrderStatusEnum.Ordered,
      isEmailToSupplier: true,
      contactEmails: ['a@test.com'],
      requiredByDate: new Date(),
      glCode: 'glCode-test',
      vendorCode: 'vendorCode-test',
      erpJobCode: 'erpJobCode-test',
      supplier: null,
      valid: false
    },
    {
      status: OrderStatusEnum.Ordered,
      isEmailToSupplier: true,
      contactEmails: ['a@test.com'],
      requiredByDate: new Date("2022, 01, 01"),
      glCode: 'glCode-test',
      vendorCode: 'vendorCode-test',
      erpJobCode: 'erpJobCode-test',
      supplier: null,
      valid: false
    },
  ].forEach((data) =>
    it('validationChanged event should emit the correct validation status of the order details form as form values are changed', () => {
      component.validationChanged.emit = jasmine.createSpy('emit');
      component.isBillingValid = component.isDeliveryValid = true;

      orderBehaviorSubject$.next({
        accountNumber: 'account-no-1',
        bomName: 'bom-name-1',
        contactEmails: data.contactEmails,
        erpSync: {
          glCode: data.glCode,
          vendorCode: data.vendorCode,
          erpJobCode: data.erpJobCode
        },
        id: 'id-1',
        internalNotes: 'internal-notes-1',
        isDigital: false,
        isEmailToSupplier: data.isEmailToSupplier,
        projectName: 'project-name-1',
        projectId: 'project-id-1',
        number: 'purchase-order-no-1',
        requiredByDate: data.requiredByDate,
        status: {
          value: data.status
        },
        supplierId: 'supplier-id',
        supplierName: 'supplier-name-1',
        totalCost: 1000,
        totalQuantity: 10,
        lastModified: new Date(),
        billing: mockSameAddress,
        delivery: mockSameAddress
      } as OrderResponse);

      selectedProjectBehaviorSubject$.next({
        id: "id",
        name: "name",
        rootId: "rootId",
        procurement: {
          erpJobCode: data.erpJobCode,
          estimator: "estimator",
          projectManager: "projectManager",
          accountProjectId: "accountProjectId",
          internalProjectId: "internalProjectId",
          suppliers: []
        }
      } as ProcurementProjectResponse)
      component.statusControl.setValue(data.status);

      expect(component.validationChanged.emit).toHaveBeenCalledWith({ isValid: data.valid });
    })
  );

  [
    { control: { value: 'abc' }, result: null },
    { control: { value: ' ' }, result: { required: true } },
    { control: { value: '' }, result: { required: true } },
    { control: null, result: { required: true } },
  ].forEach((data) => {
    it('requiredValidator should validate null, empty or whitespace control values', () => {
      component.order = { status: OrderStatusEnum.Submitted } as any;
      expect(component.requiredValidator(<any>data.control)).toEqual(data.result);
    });
  });

  [
    { control: { value: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxy' }, result: { maxlength: true } },
    { control: { value: 'test' }, result: null },
  ].forEach((data) => {
    it('maxLenghtValidator should validate max length of input', () => {
      component.order = { status: OrderStatusEnum.Submitted } as any;
      expect(component.maxLenghtValidator(<any>data.control)).toEqual(data.result);
    });
  });

  [
    { control: { value: ['trimblecorp@net.com'] }, result: null },
    { control: { value: [] }, result: { required: true } },
    { control: null, result: { required: true } },
  ].forEach((data) => {
    it('contactEmailsValidator should validate required control values', () => {
      component.isEmailToSupplierControl.setValue(true);
      component.isSendSubmitted = true;

      expect(component.contactEmailsValidator(<any>data.control)).toEqual(data.result);
    });
  });

  it('should not show contact emails validator error message when contact emails are valid', () => {
    component.isEmailToSupplierControl.setValue(true);
    component.isSendSubmitted = true;
    component.contactSelectComponent.showRequiredValidatorError = true;

    component.contactEmailsValidator({ value: ['trimblecorp@net.com'] } as any)

    expect(component.contactSelectComponent.showRequiredValidatorError).toBeFalsy();
  });

  [{ control: { value: new Date() }, result: null }].forEach((data) => {
    it('requiredValidator should validate dates', () => {
      expect(component.requiredValidator(<any>data.control)).toEqual(data.result);
    });
  });

  describe('Load Order', () => {
    it('should populate the order form with the values from the order and project model', () => {
      component.orderForm.patchValue = jasmine.createSpy('patchValue');

      const expected = mockCustomOrder;
      const expectedProject = mockSelectedProject;

      // Act
      orderBehaviorSubject$.next(expected);
      selectedProjectBehaviorSubject$.next(expectedProject);

      // Assert
      expect(component.orderForm.patchValue).toHaveBeenCalledWith(
        {
          status: expected.status.value,
          isEmailToSupplier: expected.isEmailToSupplier,
          contactEmails: expected.contactEmails,
          requiredByDate: expected.requiredByDate,
          internalNotes: expected.internalNotes,
          glCode: expected.erpSync.glCode,
          vendorCode: undefined,
          erpJobCode: expectedProject.procurement.erpJobCode,
          supplier: expected.supplierName,
          deliveryMethod: expected.deliveryMethod
        },
        jasmine.anything()
      );
    });

    it('should populate the order contacts', () => {
      const expected = {
        id: 'order-2',
        status: { value: OrderStatusEnum.Draft },
        contactEmails: ['contact-1@email.com', 'contact-2@email.com'],
        delivery: {
          address1: 'delivery-address-1'
        },
        billing: {
          address1: 'billing-address-1'
        },
        erpSync: {
          vendorCode: 'vendorCode',
          erpJobCode: 'erpJobCode'
        }
      } as OrderResponse;

      let actualContacts;
      component.orderContacts$.subscribe((contacts) => (actualContacts = contacts));

      // Act
      orderBehaviorSubject$.next(expected);

      // Assert
      expect(actualContacts).toEqual([
        { id: 'contact-1@email.com', email: 'contact-1@email.com' },
        { id: 'contact-2@email.com', email: 'contact-2@email.com' },
      ]);
    });

    it('supplierWasChanged should be set to true when a new supplier was selected', () => {
      const statusChangeSpy = spyOn(component.detailsChanged, 'emit');

      component.orderForm.markAsDirty();
      component.supplierControl.setValue('new-supplier');

      expect(statusChangeSpy).toHaveBeenCalled();
      expect(component.supplierWasChanged).toEqual(true);
    });

    it('should filter approved relationships', fakeAsync(() => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      const stateService = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const component = fixture.componentInstance;
      const stateServiceStub = spyOn(stateService, 'loadContacts');
      spyOn(stateService, 'loadRelationships');

      mockOrder.phaseType = PhaseTypeEnum.Quote;
      ordersFacade.order$ = of(mockOrder);
      stateService.contacts$ = of(mockContacts);
      stateService.relationships$ = of(mockRelaionships);

      fixture.detectChanges();
      isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
      tick(100);

      expect(stateServiceStub).toHaveBeenCalledWith(1, 100, 'supplier-id');
      expect(component.relationships.length).toEqual(2);
    }));

    it('should load contacts from state', fakeAsync(() => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      const stateService = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const component = fixture.componentInstance;
      const stateServiceStub = spyOn(stateService, 'loadContacts');
      spyOn(stateService, 'loadRelationships');

      ordersFacade.order$ = of(mockOrder);
      stateService.contacts$ = of(mockContacts);
      stateService.relationships$ = of(mockRelaionships);

      fixture.detectChanges();
      isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
      tick(100);

      expect(stateServiceStub).toHaveBeenCalledWith(1, 100, 'supplier-id');
      expect(component.allContacts$).not.toBeNull();
      component.allContacts$.subscribe((result) => {
        expect(result.length).toEqual(2);
        expect(result[0].email).toEqual('email-1');
        expect(result[1].email).toEqual('email-2');
      });
    }));

    it('should load contacts from state and to exclude contacts which are on form', fakeAsync(() => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      const stateService = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const component = fixture.componentInstance;
      const stateServiceStub = spyOn(stateService, 'loadContacts');
      spyOn(stateService, 'loadRelationships');

      ordersFacade.order$ = of(mockOrder);
      stateService.contacts$ = of(mockContacts);
      stateService.relationships$ = of(mockRelaionships);

      fixture.detectChanges();
      isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
      tick(100);

      component.contactEmailsControl.setValue(['email-1']);

      expect(stateServiceStub).toHaveBeenCalledWith(1, 100, 'supplier-id');
      expect(component.allContacts$).not.toBeNull();
      component.allContacts$.subscribe((result) => {
        expect(result.length).toEqual(1);
        expect(result[0].email).toEqual('email-2');
      });
    }));

    it('should set allContacts to empty list when no contact was found', fakeAsync(() => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      const stateService = TestBed.inject(StateService);
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const component = fixture.componentInstance;
      const stateServiceStub = spyOn(stateService, 'loadContacts');
      spyOn(stateService, 'loadRelationships');

      ordersFacade.order$ = of(mockOrder);
      stateService.contacts$ = of(null);
      stateService.relationships$ = of(mockRelaionships);

      fixture.detectChanges();
      isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
      tick(100);

      expect(stateServiceStub).toHaveBeenCalledWith(1, 100, 'supplier-id');
      component.allContacts$.subscribe((result) => {
        expect(result).toEqual([]);
      });
    }));
  });

  describe('Non Digital order >', () => {
    [
      { order: { isDigital: false, status: { value: OrderStatusEnum.Resubmitted } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Submitted } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Declined } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Draft } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Ordered } } as OrderResponse },
    ].forEach((testData) => {
      it(`should be visible the deletOrder button if the order has ${testData.order.status} status and is not digital`, () => {
        let orderSubject$ = new BehaviorSubject(testData.order);

        const ordersFacade = TestBed.inject(OrdersFacade);
        const fixture = TestBed.createComponent(OrderDetailsComponent);
        const component = fixture.componentInstance;

        ordersFacade.order$ = orderSubject$.asObservable();
        component['setupToolbar']();

        let emit: boolean;
        const deleteButton = component.ordersToolbarItems.find((x) => x.id === 'deleteOrder');
        deleteButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

        expect(emit).toBeFalsy();
      });
    });

    it('statuses shall be available', () => {
      const orderSubject = new Subject<OrderResponse>();
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = orderSubject.asObservable();
      fixture = TestBed.createComponent(OrderDetailsComponent);

      fixture.componentInstance.tabs = getTabValues();

      fixture.detectChanges();

      orderSubject.next(mockOrder);
      fixture.detectChanges();

      expect(fixture.componentInstance.orderStatuses).toContain({
        key: OrderStatusEnum.Submitted,
        translation: 'Submitted',
      });
      expect(fixture.componentInstance.orderStatuses).toContain({
        key: OrderStatusEnum.Declined,
        translation: 'Declined',
      });
      expect(fixture.componentInstance.orderStatuses).toContain({ key: OrderStatusEnum.Draft, translation: 'Draft' });
      expect(fixture.componentInstance.orderStatuses).toContain({
        key: OrderStatusEnum.Ordered,
        translation: 'Ordered',
      });
      expect(fixture.componentInstance.orderStatuses).not.toContain({
        key: OrderStatusEnum.ChangesPending,
        translation: 'ChangedPending',
      });
    });

    [{ isDigital: false }].forEach((data) => {
      it('Email order supplier checkbox details should be available', () => {
        const orderSubject = new Subject<OrderResponse>();
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = orderSubject.asObservable();
        fixture = TestBed.createComponent(OrderDetailsComponent);

        fixture.componentInstance.tabs = getTabValues();

        fixture.detectChanges();

        mockOrder.isDigital = data.isDigital;
        orderSubject.next(mockOrder);
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.css('#emailOrderToSupplierCheckbox'))).toBeDefined();
        expect(fixture.debugElement.query(By.css('#emailOrderToSupplierText'))).toBeDefined();
      });

      it('Contacts selector should be available', () => {
        const orderSubject = new Subject<OrderResponse>();
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = orderSubject.asObservable();
        fixture = TestBed.createComponent(OrderDetailsComponent);

        fixture.componentInstance.tabs = getTabValues();

        fixture.detectChanges();
        spyOn(fixture.componentInstance.orderForm, 'reset');

        mockOrder.isDigital = data.isDigital;
        orderSubject.next(mockOrder);
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.css('#contacts-selector'))).toBeDefined();
      });

      describe('Validation >', () => {
        const spyOrderFormGetControl = (fixture: ComponentFixture<OrderDetailsComponent>) => {
          return spyOn(fixture.componentInstance.orderForm, 'get').and.callThrough();
        };

        describe('Required Field >', () => {
          describe('Draft Order >', () => {
            ['contact-email', 'required-date'].forEach((field) => {
              it(`should NOT display ${field} as required when the order status is draft`, () => {
                const orderSubject = new Subject<OrderResponse>();
                const ordersFacade = TestBed.inject(OrdersFacade);
                ordersFacade.order$ = orderSubject.asObservable();
                const fixture = TestBed.createComponent(OrderDetailsComponent);

                fixture.componentInstance.tabs = getTabValues();


                fixture.detectChanges();
                isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
                if(field === 'required-date')

                fixture.detectChanges();

                orderSubject.next({...mockOrder, status: {value: OrderStatusEnum.Draft}, requiredByDate: null, contactEmails: []});
                fixture.detectChanges();

                const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-label='${field}']`))
                  .nativeElement as HTMLLabelElement;
                expect(Object.values(requiredDateLabel.classList)).not.toContain('theme-input-required-asterisk');
              });

              it(`should display ${field} as required when the "email order" option has been checked and ${field} is empty`, () => {
                const orderSubject = new Subject<OrderResponse>();
                const ordersFacade = TestBed.inject(OrdersFacade);
                ordersFacade.order$ = orderSubject.asObservable();
                const fixture = TestBed.createComponent(OrderDetailsComponent);

                fixture.componentInstance.tabs = getTabValues();

                fixture.detectChanges();
                isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
                if(field === 'required-date')
                fixture.detectChanges();

                orderSubject.next({...mockOrder, requiredByDate: null, status: {value: OrderStatusEnum.Draft}, isEmailToSupplier: true, contactEmails: []});

                spyOrderFormGetControl(fixture)
                .withArgs('isEmailToSupplier')
                .and.returnValue({ value: true } as any);
                fixture.detectChanges();

                const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-label='${field}']`))
                  .nativeElement as HTMLLabelElement;
                expect(Object.values(requiredDateLabel.classList)).toContain('theme-input-required-asterisk');
              });

              it(`should NOT display ${field} as required when the "email order" option has been checked and ${field} is not empty`, () => {
                const orderSubject = new Subject<OrderResponse>();
                const ordersFacade = TestBed.inject(OrdersFacade);
                ordersFacade.order$ = orderSubject.asObservable();
                const fixture = TestBed.createComponent(OrderDetailsComponent);

                fixture.componentInstance.tabs = getTabValues();

                fixture.detectChanges();
                isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
                if(field === 'required-date')
                fixture.detectChanges();

                orderSubject.next({...mockOrder, requiredByDate: futureDate, status: {value: OrderStatusEnum.Draft}, isEmailToSupplier: true, contactEmails: ["testEmail"]});

                spyOrderFormGetControl(fixture)
                .withArgs('isEmailToSupplier')
                .and.returnValue({ value: true } as any);
                fixture.detectChanges();

                const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-label='${field}']`))
                  .nativeElement as HTMLLabelElement;
              expect(Object.values(requiredDateLabel.classList)).not.toContain('theme-input-required-asterisk');
              });
            });
          });

          describe('Non-Draft Order >', () => {
            [OrderStatusEnum.Submitted, OrderStatusEnum.Ordered, OrderStatusEnum.Declined].forEach(
              (testOrderStatus) => {
                ['required-date'].forEach((field) => {
                  it(`should display ${field} field as required when the order status is ${testOrderStatus}`, () => {
                    const orderSubject = new Subject<OrderResponse>();
                    const ordersFacade = TestBed.inject(OrdersFacade);
                    ordersFacade.order$ = orderSubject.asObservable();

                    const projetSubject = new Subject<ProcurementProjectResponse>();
                    const stateService = TestBed.inject(StateService);
                    stateService.selectedProject$ = projetSubject.asObservable();

                    fixture = TestBed.createComponent(OrderDetailsComponent);

                    fixture.componentInstance.tabs = getTabValues();

                    fixture.detectChanges();
                    isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
                    fixture.detectChanges();

                    orderSubject.next({...mockOrder, status: {value: testOrderStatus}, requiredByDate: undefined});
                    projetSubject.next(mockSelectedProject);
                    fixture.detectChanges();

                    const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-label='${field}']`))
                      .nativeElement as HTMLLabelElement;
                    expect(Object.values(requiredDateLabel.classList)).toContain('theme-input-required-asterisk');
                  });
                });


                it('should display contact-email field as required when the "email order" option has been checked', () => {
                  const orderSubject = new Subject<OrderResponse>();
                  const ordersFacade = TestBed.inject(OrdersFacade);
                  ordersFacade.order$ = orderSubject.asObservable();
                  fixture = TestBed.createComponent(OrderDetailsComponent);


                  fixture.componentInstance.tabs = getTabValues();

                  fixture.detectChanges();
                  isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
                  fixture.detectChanges();

                  mockOrder.status = { value: testOrderStatus };
                  orderSubject.next({...mockOrder, contactEmails: []});
                  spyOrderFormGetControl(fixture)
                    .withArgs('isEmailToSupplier')
                    .and.returnValue({ value: true } as any);
                  fixture.detectChanges();

                  const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-label='contact-email']`))
                    .nativeElement as HTMLLabelElement;
                  expect(Object.values(requiredDateLabel.classList)).toContain('theme-input-required-asterisk');
                });

                it('should NOT display contact-email field as required when the "email order" option has not been checked', () => {
                  const orderSubject = new Subject<OrderResponse>();
                  const ordersFacade = TestBed.inject(OrdersFacade);
                  ordersFacade.order$ = orderSubject.asObservable();
                  fixture = TestBed.createComponent(OrderDetailsComponent);

                  fixture.componentInstance.tabs = getTabValues();
                  fixture.detectChanges();
                  isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
                  fixture.detectChanges();

                  mockOrder.status = { value: testOrderStatus };
                  orderSubject.next(mockOrder);
                  spyOrderFormGetControl(fixture)
                    .withArgs('isEmailToSupplier')
                    .and.returnValue({ value: false } as any);
                  fixture.detectChanges();

                  const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-label='contact-email']`))
                    .nativeElement as HTMLLabelElement;
                  expect(Object.values(requiredDateLabel.classList)).not.toContain('theme-input-required-asterisk');
                });

                it('should NOT display contact-email field as required when the "email-order" option has been checked and contact emails field is not empty', () => {
                  const orderSubject = new Subject<OrderResponse>();
                  const ordersFacade = TestBed.inject(OrdersFacade);
                  ordersFacade.order$ = orderSubject.asObservable();
                  fixture = TestBed.createComponent(OrderDetailsComponent);

                  fixture.componentInstance.tabs = getTabValues();

                  fixture.detectChanges();
                  isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
                  fixture.detectChanges();

                  orderSubject.next({...mockOrder, contactEmails: ['testEmail']});
                  spyOrderFormGetControl(fixture)
                  .withArgs('isEmailToSupplier')
                  .and.returnValue({ value: true } as any);
                  fixture.detectChanges();

                  const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-label='contact-email']`))
                    .nativeElement as HTMLLabelElement;
                  expect(Object.values(requiredDateLabel.classList)).not.toContain('theme-input-required-asterisk');
                })
              }
            );
          });

          describe('Quote >', () => {
            ['contact-email', 'required-date', 'supplier'].forEach((field) => {
              it(`should display ${field} as required when the "email quote" option has been checked and ${field} is empty`, () => {
                const orderSubject = new Subject<OrderResponse>();
                const ordersFacade = TestBed.inject(OrdersFacade);
                ordersFacade.order$ = orderSubject.asObservable();
                const fixture = TestBed.createComponent(OrderDetailsComponent);

                fixture.componentInstance.tabs = getTabValues();

                fixture.detectChanges();
                isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
                if(field === 'required-date')
                fixture.detectChanges();

                orderSubject.next({...mockOrder, phaseType:PhaseTypeEnum.Quote, requiredByDate: null, isEmailToSupplier: true, contactEmails: [], supplierName: null});

                spyOrderFormGetControl(fixture)
                .withArgs('isEmailToSupplier')
                .and.returnValue({ value: true } as any);
                fixture.detectChanges();

                const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-label='${field}']`))
                  .nativeElement as HTMLLabelElement;
                expect(Object.values(requiredDateLabel.classList)).toContain('theme-input-required-asterisk');
              });

              it(`should NOT display ${field} as required when the "email quote" option has been checked and ${field} is not empty`, () => {
                const orderSubject = new Subject<OrderResponse>();
                const ordersFacade = TestBed.inject(OrdersFacade);
                ordersFacade.order$ = orderSubject.asObservable();
                const fixture = TestBed.createComponent(OrderDetailsComponent);

                fixture.componentInstance.tabs = getTabValues();


                fixture.detectChanges();
                isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
                if(field === 'required-date')
                fixture.detectChanges();

                orderSubject.next({...mockOrder, phaseType:PhaseTypeEnum.Quote, requiredByDate: futureDate, isEmailToSupplier: true, contactEmails: ["testEmail"], supplierName: "supplierName"});

                spyOrderFormGetControl(fixture)
                .withArgs('isEmailToSupplier')
                .and.returnValue({ value: true } as any);
                fixture.detectChanges();

                const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-label='${field}']`))
                  .nativeElement as HTMLLabelElement;
              expect(Object.values(requiredDateLabel.classList)).not.toContain('theme-input-required-asterisk');
              });
            });
          });
        });

        describe('Required Errors >', () => {
          ['required-date'].forEach((selector) => {
            it('should show validation errors when submitted and required fields are empty', () => {
              spyOrderFormGetControl(fixture)
                .withArgs('isEmailToSupplier')
                .and.returnValue({ value: true } as any);

              // Act
              component.orderForm.patchValue({
                contactEmails: [],
                requiredByDate: undefined
              });

              isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });

              fixture.componentInstance.tabs = getTabValues();

              fixture.detectChanges();
              fixture.componentInstance.submit();
              fixture.detectChanges();

              // Assert
              const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-error='${selector}']`));
              expect(requiredDateLabel).not.toBe(null);
              expect(Object.values(requiredDateLabel.nativeElement.classList)).toContain('theme-input-error-message');
            });

            it('should NOT show validation errors when submitted and required fields are populated', () => {
              spyOrderFormGetControl(fixture)
                .withArgs('isEmailToSupplier')
                .and.returnValue({ value: true } as any);

              // Act
              component.orderForm.patchValue({
                contactEmails: ['email'],
                requiredByDate: futureDate
              });

              fixture.componentInstance.tabs = getTabValues();

              fixture.detectChanges();

              // Assert
              const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-error='${selector}']`));
              expect(requiredDateLabel).toBe(null);
            });
          });

          ['erp-job-code', 'gl-code', 'vendor-code'].forEach((selector) => {
            it('should display that fields are required', () => {
              mockOrder.erpSync = {
                erpJobCode: '',
                glCode: '',
                vendorCode: ''
              } as ErpSync;

              let order: OrderResponse = mockOrder;
              let orderSubject$ = new BehaviorSubject(order);

              const ordersFacade = TestBed.inject(OrdersFacade);
              ordersFacade.order$ = orderSubject$.asObservable();

              const stateService = TestBed.inject(StateService);
              stateService.isSendToERPEnabled$ = of(true);

              fixture = TestBed.createComponent(OrderDetailsComponent);

              fixture.componentInstance.tabs = getTabValues();

              fixture.detectChanges();
              isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
              fixture.componentInstance.tabs[0].active = true;
              fixture.detectChanges();
              spyOn(fixture.componentInstance.orderForm, 'reset');
              fixture.componentInstance.isSyncSubmitted = true;
              fixture.componentInstance.submitSyncRequest();
              fixture.detectChanges();

              const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-label='${selector}']`))
                .nativeElement as HTMLLabelElement;
              expect(Object.values(requiredDateLabel.classList)).toContain('theme-input-required-asterisk');
            });

            it('should show validation errors when form submitted and required fields are empty', () => {
              spyOrderFormGetControl(fixture)
                .withArgs('isEmailToSupplier')
                .and.returnValue({ value: true } as any);

              component.orderForm.patchValue({
                erpJobCode: '',
                glCode: '',
                vendorCode: ''
              });

              fixture.componentInstance.submitSyncRequest();
              fixture.detectChanges();

              const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-error='${selector}']`));
              expect(requiredDateLabel).not.toBe(null);
              expect(Object.values(requiredDateLabel.nativeElement.classList)).toContain('theme-input-error-message');
            });

            it('should NOT show validation errors when submitted and required fields are populated', () => {
              mockOrder.delivery = mockEmptyAddress;
              let order: OrderResponse = mockOrder;
              let orderSubject$ = new BehaviorSubject(order);

              const ordersFacade = TestBed.inject(OrdersFacade);
              ordersFacade.order$ = orderSubject$.asObservable();

              component.orderForm.patchValue({
                glCode: 'goCode',
                erpJobCode: 'erpJobCode',
                vendorCode: 'vendorCode',
              });

              fixture.componentInstance.submitSyncRequest();
              fixture.detectChanges();
              const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-error='${selector}']`));

              expect(requiredDateLabel).toBe(null);
              expect(component.isDeliveryValid).toBe(true);
            });
          });

          ['supplier'].forEach((selector) => {
            it('should show validation errors when submitted and supplier required field is empty', () => {
              spyOrderFormGetControl(fixture)
                .withArgs('isEmailToSupplier')
                .and.returnValue({ value: true } as any);

              // Act
              component.isQuote = true;
              component.orderForm.patchValue({
                contactEmails: [],
                requiredByDate: undefined,
                supplier: ''
              });
              fixture.detectChanges();
              isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
              fixture.componentInstance.submit();
              fixture.detectChanges();

              // Assert
              const supplierLabel = fixture.debugElement.query(By.css(`[data-test-error='${selector}']`));
              expect(supplierLabel).not.toBe(null);
              expect(Object.values(supplierLabel.nativeElement.classList)).toContain('theme-input-error-message');
            });

            it('should NOT show validation errors when submitted and supplier required field is populated', () => {
              spyOrderFormGetControl(fixture)
                .withArgs('isEmailToSupplier')
                .and.returnValue({ value: true } as any);

              // Act
              component.isQuote = true;
              component.orderForm.patchValue({
                contactEmails: ['email'],
                requiredByDate: futureDate,
                supplier: "supplier"
              });
              fixture.detectChanges();
              isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
              fixture.detectChanges();

              // Assert
              const supplierLabel = fixture.debugElement.query(By.css(`[data-test-error='${selector}']`));
              expect(supplierLabel).toBe(null);
            });
          });
        });

        describe('Emit Status >', () => {
          describe('Draft Order >', () => {
            it('should get relationships from server(multiple pages)', fakeAsync(() => {
              const fixture = TestBed.createComponent(OrderDetailsComponent);
              const stateService = TestBed.inject(StateService);
              const component = fixture.componentInstance;

              spyOn(stateService, 'loadRelationships');
              mockRelaionships.totalItems = mockRelaionships.totalPages = 2;
              stateService.relationships$ = of(mockRelaionships);

              component.loadRelationships();
              tick(100);

              expect(component.relationships).not.toBeNull();
            }));

            it('should populate a dropdown list with all approved relationships', fakeAsync(() => {
              const fixture = TestBed.createComponent(OrderDetailsComponent);
              const component = fixture.componentInstance;
              const stateService = TestBed.inject(StateService);

              spyOn(stateService, 'loadRelationships');
              stateService.relationships$ = of(mockRelaionships);
              fixture.detectChanges();

              isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
              tick(100);

              const supplierList = component.relationships;
              expect(supplierList.length).toBe(2);
              expect(supplierList[0].distributor.name).toBe("Distributor one");
              expect(supplierList[1].distributor.name).toBe("Distributor two");
            }));

            it('should get the right vendorCode, base on the distributorId from order', fakeAsync(() => {
              const fixture = TestBed.createComponent(OrderDetailsComponent);
              const component = fixture.componentInstance;
              const stateService = TestBed.inject(StateService);

              spyOn(stateService, 'loadRelationships');
              stateService.relationships$ = of(mockRelaionships);
              mockOrder = {
                phaseType: PhaseTypeEnum.Order,
                erpSync: { vendorCode: undefined } as ErpSync,
                supplierId: 'distributor-id-1'
              } as OrderResponse;

              fixture.detectChanges();
              isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
              tick(100);

              expect(component.vendorCode).toBe('1234');
            }));

            it('should publish a validation passed if the email order option has not been checked and required fields are empty', () => {
              component.order.status.value = OrderStatusEnum.Draft;
              component.isBillingValid = component.isDeliveryValid = true;

              fixture.detectChanges();

              const emits = [];
              component.validationChanged.subscribe((isValid) => emits.push(isValid));
              component.submit();

              expect(emits.pop()).toEqual({ isValid: true });
            });

            it('should publish a validation failure if the email order option has been checked and required fields are empty', () => {
              component.order.status.value = OrderStatusEnum.Draft;
              fixture.detectChanges();
              spyOrderFormGetControl(fixture)
                .withArgs('isEmailToSupplier')
                .and.returnValue({ value: true } as any);

              const emits = [];
              component.validationChanged.subscribe((isValid) => emits.push(isValid));

              // Act
              component.orderForm.patchValue({
                isEmailToSupplier: true,
                contactEmails: [],
                requiredByDate: futureDate
              });

              component.submit();

              expect(emits.pop()).toEqual({ isValid: false });
            });

            it('should publish validation passed if the email order option has been checked and required fields are populated', () => {
              component.order.status.value = OrderStatusEnum.Submitted;
              component.isBillingValid = component.isDeliveryValid = true;

              fixture.detectChanges();

              const emits = [];
              component.validationChanged.subscribe((isValid) => emits.push(isValid));

              // Act
              component.orderForm.patchValue({
                contactEmails: ['email'],
                requiredByDate: futureDate
              });

              // Assert
              expect(emits.pop()).toEqual({ isValid: true });
            });
          });

          describe('Non-Draft Order >', () => {
            [OrderStatusEnum.Submitted, OrderStatusEnum.Ordered, OrderStatusEnum.Declined].forEach(
              (testOrderStatus) => {
                it('should publish a validation passed if required fields are populated', () => {
                  component.order.status.value = testOrderStatus;
                  component.isBillingValid = component.isDeliveryValid = true;

                  fixture.detectChanges();

                  const emits = [];
                  component.validationChanged.subscribe((isValid) => emits.push(isValid));

                  // Act
                  component.orderForm.patchValue({
                    contactEmails: ['email'],
                    requiredByDate: futureDate
                  });

                  // Assert
                  expect(emits.pop()).toEqual({ isValid: true });
                });

                it('should publish a validation failure if required fields are empty', () => {
                  component.order.status.value = testOrderStatus;
                  component.isBillingValid = component.isDeliveryValid = true;

                  fixture.detectChanges();

                  const emits = [];
                  component.validationChanged.subscribe((isValid) => emits.push(isValid));

                  // Act
                  component.orderForm.patchValue({
                    isEmailToSupplier: true,
                    contactEmails: [],
                    requiredByDate: futureDate
                  });

                  component.submit();

                  // Assert
                  expect(emits.pop()).toEqual({ isValid: false });
                });
              }
            );
          });
        });
      });
    });
  });

  describe('Digital order >', () => {
    [
      { order: { isDigital: true, status: { value: OrderStatusEnum.Resubmitted } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Submitted } } as OrderResponse },
    ].forEach((testData) => {
      it(`should not be visible the deleteOrder button if the order has ${testData.order.status} status and is digital`, () => {
        let orderSubject$ = new BehaviorSubject(testData.order);

        const ordersFacade = TestBed.inject(OrdersFacade);
        const fixture = TestBed.createComponent(OrderDetailsComponent);
        const component = fixture.componentInstance;

        ordersFacade.order$ = orderSubject$.asObservable();
        component['setupToolbar']();

        let emit: boolean;
        const deleteButton = component.ordersToolbarItems.find((x) => x.id === 'deleteOrder');
        deleteButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

        expect(emit).toBeTruthy();
      });
    });

    it('statuses shall be available', () => {
      const orderSubject = new Subject<OrderResponse>();
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = orderSubject.asObservable();
      fixture = TestBed.createComponent(OrderDetailsComponent);

      fixture.componentInstance.tabs = getTabValues();

      fixture.detectChanges();

      orderSubject.next(mockOrder);
      fixture.detectChanges();

      expect(fixture.componentInstance.orderStatuses).toContain({
        key: OrderStatusEnum.Submitted,
        translation: 'Submitted',
      });
      expect(fixture.componentInstance.orderStatuses).toContain({
        key: OrderStatusEnum.Declined,
        translation: 'Declined',
      });
      expect(fixture.componentInstance.orderStatuses).toContain({ key: OrderStatusEnum.Draft, translation: 'Draft' });
      expect(fixture.componentInstance.orderStatuses).toContain({
        key: OrderStatusEnum.Ordered,
        translation: 'Ordered',
      });
      expect(fixture.componentInstance.orderStatuses).toContain({
        key: OrderStatusEnum.ChangesPending,
        translation: 'ChangesPending',
      });
      expect(fixture.componentInstance.orderStatuses).toContain({
        key: OrderStatusEnum.Resubmitted,
        translation: 'Resubmitted',
      });
    });

    it('Email order supplier checkbox details should not be available', async () => {
      const orderSubject = new Subject<OrderResponse>();
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = orderSubject.asObservable();
      fixture = TestBed.createComponent(OrderDetailsComponent);

      fixture.componentInstance.tabs = getTabValues();

      fixture.detectChanges();

      orderSubject.next({
        isDigital: true,
        status: { value: OrderStatusEnum.Draft },
        billing: {
          address1: 'billing-address-1'
        },
        delivery: {
          address1: 'delivery-address-1'
        },
        erpSync: {
          glCode: 'glCode-test',
          vendorCode: 'vendorCode-test'
        }
      } as any);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('#emailOrderToSupplierCheckbox'))).toBeNull();
      expect(fixture.debugElement.query(By.css('#emailOrderToSupplierText'))).toBeNull();
    });

    it('Contacts selector should not be available', () => {
      const orderSubject = new Subject<OrderResponse>();
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = orderSubject.asObservable();
      fixture = TestBed.createComponent(OrderDetailsComponent);

      fixture.componentInstance.tabs = getTabValues();


      fixture.detectChanges();
      spyOn(fixture.componentInstance.orderForm, 'reset');

      orderSubject.next(mockOrder);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('#contacts-selector'))).toBeNull();
    });

    describe('Order Editability - Submitted Status >', () => {
      beforeEach(() => {
        const orderSubject = new Subject<OrderResponse>();
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = orderSubject.asObservable();

        fixture = TestBed.createComponent(OrderDetailsComponent);
        fixture.componentInstance.tabs = getTabValues();

        isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
        fixture.detectChanges();

        orderSubject.next({
          isDigital: true,
          status: { value: OrderStatusEnum.Submitted },
          billing: {
            address1: 'billing-address-1'
          },
          delivery: {
            address1: 'delivery-address-1'
          },
          erpSync: {
            glCode: 'glCode-test',
            vendorCode: 'vendorCode-test',
            erpJobCode: 'erpJobCode-test'
          }
        } as any);
        fixture.detectChanges();
      });


      it('should disable gl code input', () => {
        const glCode = fixture.debugElement.query(By.css(`input[name='glCode']`)).nativeElement as HTMLInputElement;
        expect(glCode.disabled).toBeTruthy();
      });

      it('should disable internal notes input', () => {
        const internalNotes = fixture.debugElement.query(By.css(`textarea[name='internalNotes']`))
          .nativeElement as HTMLTextAreaElement;
        expect(internalNotes.disabled).toBeTruthy();
      });
    });

    describe('Order Editability - Resubmitted Status >', () => {
      beforeEach(() => {
        const orderSubject = new Subject<OrderResponse>();
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = orderSubject.asObservable();

        fixture = TestBed.createComponent(OrderDetailsComponent);
        fixture.componentInstance.tabs = getTabValues();

        fixture.detectChanges();
        isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
        fixture.detectChanges();

        orderSubject.next({
          isDigital: true,
          status: { value: OrderStatusEnum.Resubmitted },
          billing: {
            address1: 'billing-address-1'
          },
          delivery: {
            address1: 'delivery-address-1'
          },
          erpSync: {
            glCode: 'glCode-test',
            vendorCode: 'vendorCode-test',
            erpJobCode: 'erpJobCode-test'
          }
        } as any);
        fixture.detectChanges();
      });

      it('should disable gl code input', () => {
        const glCode = fixture.debugElement.query(By.css(`input[name='glCode']`)).nativeElement as HTMLInputElement;
        expect(glCode.disabled).toBeTruthy();
      });

      it('should disable interanal notes input', () => {
        const internalNotes = fixture.debugElement.query(By.css(`textarea[name='internalNotes']`))
          .nativeElement as HTMLTextAreaElement;
        expect(internalNotes.disabled).toBeTruthy();
      });
    });

    describe('Validation >', () => {
      beforeEach(() => {
        const orderSubject = new Subject<OrderResponse>();
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = orderSubject.asObservable();

        fixture = TestBed.createComponent(OrderDetailsComponent);
        fixture.componentInstance.tabs = getTabValues();
        fixture.detectChanges();
        isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
        fixture.detectChanges();

        orderSubject.next({
          isDigital: true,
          status: { value: OrderStatusEnum.Draft },
          billing: {
            address1: ''
          },
          delivery: {
            address1: ''
          },
          erpSync: {
            glCode: 'glCode-test',
            vendorCode: 'vendorCode-test',
            erpJobCode: 'erpJobCode-test'
          },
          contactEmails: [],
          requiredByDate: undefined
        } as any);
        fixture.detectChanges();
      });

      const spyOrderFormGetControl = (fixture: ComponentFixture<OrderDetailsComponent>) => {
        return spyOn(fixture.componentInstance.orderForm, 'get').and.callThrough();
      };

      describe('Required Field >', () => {
        ['required-date'].forEach((selector) => {
          it('should display fields as required', () => {
            fixture.detectChanges();

            const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-label='${selector}']`))
              .nativeElement as HTMLLabelElement;
            expect(Object.values(requiredDateLabel.classList)).toContain('theme-input-required-asterisk');
          });
        });
      });

      describe('Required Errors >', () => {
        ['required-date'].forEach((selector) => {
          it('should show validation errors when form submitted and required fields are empty', () => {
            // Act
            fixture.componentInstance.submit();
            fixture.detectChanges();

            // Assert
            const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-error='${selector}']`));
            expect(requiredDateLabel).not.toBe(null);
            expect(Object.values(requiredDateLabel.nativeElement.classList)).toContain('theme-input-error-message');
          });

          it('should NOT show validation errors when form is submitted and required fields are populated', () => {
            // Act
            component.orderForm.patchValue({
              contactEmails: ['email'],
              requiredByDate: futureDate
            });
            fixture.detectChanges();

            // Assert
            const requiredDateLabel = fixture.debugElement.query(By.css(`[data-test-error='${selector}']`));
            expect(requiredDateLabel).toBe(null);
          });
        });

        it('should show validation error when form is submited and required-date is in past', () => {

          const orderSubject = new Subject<OrderResponse>();
          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.order$ = orderSubject.asObservable();

          fixture = TestBed.createComponent(OrderDetailsComponent);
          fixture.componentInstance.tabs = getTabValues();

          fixture.detectChanges();
          isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
          fixture.detectChanges();

          orderSubject.next({
            isDigital: true,
            status: { value: OrderStatusEnum.Draft },
            billing: {
              address1: ''
            },
            delivery: {
              address1: ''
            },
            erpSync: {
              glCode: 'glCode-test',
              vendorCode: 'vendorCode-test',
              erpJobCode: 'erpJobCode-test'
            },
            contactEmails: [],
            requiredByDate: new Date('2022,01,01')
          } as any);
          fixture.detectChanges();

          fixture.componentInstance.submit();
          fixture.detectChanges();

          const futureDateLabel = fixture.debugElement.query(By.css(`[data-test-error='required-future-date']`));
          expect(futureDateLabel).not.toBe(null);
          expect(Object.values(futureDateLabel.nativeElement.classList)).toContain('theme-input-error-message');
        })
      });

      describe('Emit Status >', () => {
        describe('Draft Order >', () => {
          it('should publish a validation failure if required fields are empty', () => {
            component.order.status.value = OrderStatusEnum.Draft;

            component.tabs = getTabValues();

            fixture.detectChanges();
            spyOrderFormGetControl(fixture)
              .withArgs('isEmailToSupplier')
              .and.returnValue({ value: true } as any);

            const emits = [];
            component.validationChanged.subscribe((isValid) => emits.push(isValid));

            // Act
            component.orderForm.patchValue({
              isEmailToSupplier: true,
              contactEmails: [],
              requiredByDate: futureDate
            });

            component.submit();

            expect(emits.pop()).toEqual({ isValid: false });
          });

          it('should publish validation passed if required fields are populated', () => {
            component.order.status.value = OrderStatusEnum.Submitted;
            component.isBillingValid = component.isDeliveryValid = true;

            fixture.detectChanges();

            const emits = [];
            component.validationChanged.subscribe((isValid) => emits.push(isValid));

            // Act
            component.orderForm.patchValue({
              contactEmails: ['email'],
              requiredByDate: futureDate
            });

            // Assert
            expect(emits.pop()).toEqual({ isValid: true });
          });
        });

        describe('Non-Draft Order >', () => {
          [OrderStatusEnum.Submitted, OrderStatusEnum.Ordered, OrderStatusEnum.Declined].forEach((testOrderStatus) => {
            it('should publish a validation passed if required fields are populated', () => {
              component.order.status.value = testOrderStatus;
              component.isBillingValid = component.isDeliveryValid = true;

              fixture.detectChanges();

              const emits = [];
              component.validationChanged.subscribe((isValid) => emits.push(isValid));

              // Act
              component.orderForm.patchValue({
                contactEmails: ['email'],
                requiredByDate: futureDate
              });

              // Assert
              expect(emits.pop()).toEqual({ isValid: true });
            });

            it('should publish a validation failure if required fields are empty', () => {
              component.order.status.value = testOrderStatus;
              component.isBillingValid = component.isDeliveryValid = true;

              fixture.detectChanges();

              const emits = [];
              component.validationChanged.subscribe((isValid) => emits.push(isValid));

              // Act
              component.orderForm.patchValue({
                contactEmails: undefined,
                requiredByDate: undefined,
                supplier: undefined
              });

              component.submit();

              // Assert
              expect(emits.pop()).toEqual({ isValid: false });
            });
          });
        });
      });
    });
  });

  describe('getStatusTranslation', () => {
    beforeEach(() => {
      component.orderStatuses = [
        { key: OrderStatusEnum.Draft, translation: 'Draft' },
        { key: OrderStatusEnum.Submitted, translation: 'Submitted' },
        { key: OrderStatusEnum.Ordered, translation: 'Ordered' },
        { key: OrderStatusEnum.Declined, translation: 'Declined' },
        { key: OrderStatusEnum.ChangesPending, translation: 'ChangesPending' },
        { key: OrderStatusEnum.Resubmitted, translation: 'Resubmitted' },
      ];
    });

    it('should return translated text when order status is draft', () => {
      const result = component.getStatusTranslation(OrderStatusEnum.Draft);

      expect(result).toEqual(OrderStatusEnum.Draft);
    });

    it('should return translated text when order status is submitted', () => {
      const result = component.getStatusTranslation(OrderStatusEnum.Submitted);

      expect(result).toEqual(OrderStatusEnum.Submitted);
    });

    it('should return translated text when order status is ordered', () => {
      const result = component.getStatusTranslation(OrderStatusEnum.Ordered);

      expect(result).toEqual(OrderStatusEnum.Ordered);
    });

    it('should return translated text when order status is declined', () => {
      const result = component.getStatusTranslation(OrderStatusEnum.Declined);

      expect(result).toEqual(OrderStatusEnum.Declined);
    });

    it('should return translated text when order status is changes pending', () => {
      const result = component.getStatusTranslation(OrderStatusEnum.ChangesPending);

      expect(result).toEqual(OrderStatusEnum.ChangesPending);
    });

    it('should return translated text when order status is Resubmitted', () => {
      const result = component.getStatusTranslation(OrderStatusEnum.Resubmitted);

      expect(result).toEqual(OrderStatusEnum.Resubmitted);
    });
  });

  describe('onSameAddressCheckChange', () => {
    it('should set the sameAddressIsCheck to true when the checkbox is check', () => {
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const component = fixture.componentInstance;

      component.tabs = getTabValues();

      fixture.detectChanges();
      component.onSameAddressCheckChange({ value: true });

      expect(component.sameAddressIsCheck).toEqual(true);
    });
  });

  describe('onDelete', () => {
    it('should emit a delete event on click', () => {
      var deleteSpy = spyOn(component.deleteOrder, 'emit');
      component.onDelete();

      expect(deleteSpy).toHaveBeenCalled();
    });
  });

  describe('Order RequiredByDate', () => {

    [
      {requiredDate: new Date('0001-01-01T00:00:00Z'), result: null},
      {requiredDate: new Date(), result: new Date()}
    ].forEach((data) => {
      it(`should display ${data.result} for order requiredByDate field if it has the value ${data.requiredDate}`, () => {
        const fixture = TestBed.createComponent(OrderDetailsComponent);
        const component = fixture.componentInstance;

        component.tabs = getTabValues();

        fixture.detectChanges();

        mockOrder.requiredByDate = data.requiredDate;
        orderBehaviorSubject$.next(mockOrder);

        expect(component.order.requiredByDate).toEqual(data.result);
      })

    });
  });

  describe('Addresses Are Equal', () => {
    it('should set isCheck to ture when addresses are equal', () => {
      mockOrder.billing = mockOrder.delivery = mockSameAddress;

      let order: OrderResponse = mockOrder;
      let orderSubject$ = new BehaviorSubject(order);

      const ordersFacade = TestBed.inject(OrdersFacade);
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const component = fixture.componentInstance;

      component.tabs = getTabValues();

      ordersFacade.order$ = orderSubject$.asObservable();

      fixture.detectChanges();
      component.addressesAreEqual();

      expect(component.isChecked).toEqual(true);
    });

    it('should set isCheck to false when addresses are not equal', () => {
      mockOrder.billing = mockBillingAddress;
      mockOrder.delivery = mockDeliveryAddress;

      let order: OrderResponse = mockOrder;
      let orderSubject$ = new BehaviorSubject(order);

      const ordersFacade = TestBed.inject(OrdersFacade);
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const component = fixture.componentInstance;

      component.tabs = getTabValues();


      ordersFacade.order$ = orderSubject$.asObservable();

      fixture.detectChanges();
      component.addressesAreEqual();

      expect(component.isChecked).toEqual(false);
    });

    it('should set isCheck to false when addresses are null', () => {
      let order: OrderResponse = mockOrder;
      let orderSubject$ = new BehaviorSubject(order);

      const ordersFacade = TestBed.inject(OrdersFacade);
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const component = fixture.componentInstance;

      component.tabs = getTabValues();

      ordersFacade.order$ = orderSubject$.asObservable();

      Object.keys(mockOrder.billing).forEach(key => {
        mockOrder.billing[key as keyof CivicAddress] = null;
      });

      Object.keys(mockOrder.delivery).forEach(key => {
        mockOrder.delivery[key as keyof CivicAddress] = null;
      });

      fixture.detectChanges();
      component.addressesAreEqual();

      expect(component.isChecked).toEqual(false);
    });
  });

  describe('onTabChange', () => {
    it('should change tab', () => {
      isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
      fixture.detectChanges();
      component.onTabChange({detail:"deliveryDetailsTab"});

      expect(component.tabs[1].active).toBe(true);
    });
  });

  describe('onCivicAddressChanged', () => {
    it('should set the same delivery and billing address when sameAddress checkbox is check', () => {
      let order: OrderResponse = mockOrder;
      let orderSubject$ = new BehaviorSubject(order);

      const ordersFacade = TestBed.inject(OrdersFacade);
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const component = fixture.componentInstance;

      component.tabs = getTabValues();


      ordersFacade.order$ = orderSubject$.asObservable();

      fixture.detectChanges();
      isLoadOrderSuccessSubject$.next({ success: true, orderResponse: mockOrder });
      fixture.detectChanges();

      component.sameAddressIsCheck = true;
      orderBehaviorSubject$.next(mockCustomOrder);

      component.onCivicAddressChanged({ updatedCivicAddress: mockCustomOrder}, null);
      ordersFacade.orderDetailsChanged(mockCustomOrder);

      expect(component.order.billing).toEqual(component.order.delivery);
    });

    it('should the delivery and billing address to be different when sameAddress checkbox is uncheck', () => {
      let order: OrderResponse = mockOrder;
      let orderSubject$ = new BehaviorSubject(order);

      const ordersFacade = TestBed.inject(OrdersFacade);
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const component = fixture.componentInstance;

      component.tabs = getTabValues();

      ordersFacade.order$ = orderSubject$.asObservable();

      fixture.detectChanges();

      component.sameAddressIsCheck = false;
      orderBehaviorSubject$.next(mockCustomOrder);

      component.onCivicAddressChanged({ updatedCivicAddress: mockCustomOrder}, null);
      ordersFacade.orderDetailsChanged(mockCustomOrder);

      expect(component.order.billing).not.toEqual(component.order.delivery);
    });

    it('should update the delivery address when child is not billing component', () => {
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const component = fixture.componentInstance;
      const billingComponent = component.billingComponent;
      const event = { updatedCivicAddress: mockBillingAddress };

      component.order = { billing: undefined, delivery: undefined } as OrderResponse;

      component.onCivicAddressChanged(event, billingComponent);

      expect(component.order.billing).toEqual(mockBillingAddress);
    });

    it('should update the delivery address when child is not billing component', () => {
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const component = fixture.componentInstance;
      const event = { updatedCivicAddress: mockBillingAddress };

      component.order = { billing: undefined, delivery: undefined } as OrderResponse;

      component.onCivicAddressChanged(event, null);

      expect(component.order.delivery).toEqual(mockBillingAddress);
    });
  });

  describe('changeTab', () => {
    beforeEach(() => {
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const component = fixture.componentInstance;

      component.tabs = getTabValues();
    })

    it('should make first tab active when order detail and order delivery forms are invalid', () => {
      component["changeTab"](false, false);
      expect(component.tabs[0].active).toEqual(true);
      expect(component.tabs[1].active).toEqual(false);
    });

    it('should make second tab active when order delivery is invalid and order detail is valid', () => {
      component["changeTab"](false, true);
      expect(component.tabs[0].active).toEqual(false);
      expect(component.tabs[1].active).toEqual(true);
    });
  });

  describe('IsQuote', () => {
    it('should return true when the phaseType is Quote', () => {
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const orderFacade = TestBed.inject(OrdersFacade);
      const component = fixture.componentInstance;
      component.tabs = getTabValues();

      mockOrder.phaseType = PhaseTypeEnum.Quote;
      orderFacade.order$ = of(mockOrder);

      fixture.detectChanges();

      expect(component.isQuote).toEqual(true);
    });

    it('should return false when the phaseType is Order', () => {
      const fixture = TestBed.createComponent(OrderDetailsComponent);
      const orderFacade = TestBed.inject(OrdersFacade);
      const component = fixture.componentInstance;
      component.tabs = getTabValues();

      mockOrder.phaseType = PhaseTypeEnum.Order;
      orderFacade.order$ = of(mockOrder);

      fixture.detectChanges();

      expect(component.isQuote).toEqual(false);
    });
  });

  describe('UpdateTextOfTooltip', () => {

    beforeEach(() => {
      fixture = TestBed.createComponent(OrderDetailsComponent);
      component = fixture.componentInstance;
      component.tabs = getTabValues();

      fixture.detectChanges();
    })

    it('should set the tooltipText to empty when no supplier was selected', () => {
      const event = ({ selectedItem: { name: "" }});
      component.updateTextOfTooltip(event);

      expect(component.tooltipText).toEqual("");
    });

    it('should set the tooltipText to name of item selected by user from dropdown', () => {
      const event = ({ selectedItem: {name:"test" }});

      component.updateTextOfTooltip(event);

      expect(component.tooltipText).toEqual("test");
    });
  });

  describe('isDeliveryTabActive', () => {
    [true, false]
    .forEach((value) => {
      it(`should return ${value} if the delivery tab is active`, () => {
        component.tabs[0].active = !value;
        component.tabs[1].active = value;

        let result = component.isDeliveryTabActive();

        expect(result).toEqual(value);
      })
    })
  })
});
