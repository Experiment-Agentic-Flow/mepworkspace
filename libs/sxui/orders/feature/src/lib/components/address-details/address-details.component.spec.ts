import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AddressDetailsComponent } from './address-details.component';
import { MockModule, MockService } from 'ng-mocks';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { StateService } from '@hcworkspace/sxui/orders/feature';
import {
  DeliveryMethodEnum,
  ErpSync,
  OrderResponse,
  OrderStatusEnum,
  ProgressStatusEnum,
} from '@hcworkspace/sxui/orders/model';
import { CivicAddress } from '@hcworkspace/shared/user-interface/mep-civic-address';
import { ProcurementProjectResponse } from '@hcworkspace/sxui/procurement-projects/model';
import { ContactResponse, Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { FormsModule, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { forwardRef, provideZoneChangeDetection } from '@angular/core';
import { MatMenu, MatMenuItem, MatMenuModule } from '@angular/material/menu';
import { DxCheckBoxModule, DxDateBoxModule, DxRadioGroupModule } from 'devextreme-angular';
import { SharedContactsUiModule } from '@hcworkspace/shared-platform-mep-contacts-ui';

describe('AddressDetailsComponent', () => {
  let component: AddressDetailsComponent;
  let fixture: ComponentFixture<AddressDetailsComponent>;
  let mockOrder: OrderResponse;
  let mockAddress: CivicAddress;
  let mockErp: ErpSync;
  let mockSelectedProject: ProcurementProjectResponse;
  let orderBehaviorSubject$: Subject<OrderResponse>;
  const currentDate = new Date();
  const futureDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1);
  let selectedProjectBehaviorSubject$: Subject<ProcurementProjectResponse>;
  let mockContacts: Paginated<ContactResponse>;

  beforeEach(async () => {
    mockAddress = {
      address1: 'address-1',
      address2: 'address-2',
      stateProvince: 'state',
      city: 'city',
      postalCode: 'postalCode',
      country: 'country',
    } as CivicAddress;

    mockErp = {
      status: { value: ProgressStatusEnum.Completed },
      vendorCode: 'vendorCode',
      glCode: 'glCode',
      erpJobCode: 'erpJobCode',
      syncDateTime: new Date('2023-03-20T06:29:18.247Z'),
    } as ErpSync;

    mockOrder = {
      accountNumber: 'account-no-1',
      billing: mockAddress,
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
      delivery: mockAddress,
      status: { value: OrderStatusEnum.Submitted },
      supplierId: 'supplier-id',
      supplierName: 'supplier-name-1',
      totalCost: 1000,
      totalQuantity: 10,
      lastModified: new Date(),
      deliveryMethod: DeliveryMethodEnum.Delivery,
    } as OrderResponse;

    mockSelectedProject = {
      id: 'id',
      name: 'name',
      rootId: 'rootId',
      procurement: {
        erpJobCode: 'erpJobCode',
        estimator: 'estimator',
        projectManager: 'projectManager',
        accountProjectId: 'accountProjectId',
        internalProjectId: 'internalProjectId',
        suppliers: [],
      },
    } as ProcurementProjectResponse;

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

    const ordersFacadeStub = MockService(OrdersFacade, {
      order$: EMPTY,
      isLoadOrderSuccess$: EMPTY,
      isSaveOrderSuccess$: EMPTY,
      isSendOrderSuccess$: EMPTY,
    });

    const stateServiceStub = MockService(StateService, {
      isSendToERPEnabled$: EMPTY,
      selectedProject$: EMPTY,
      relationships$: EMPTY,
      contacts$: EMPTY,
      getProject: () => mockSelectedProject,
      selectProject: () => {},
      loadRelationships: () => {},
      loadContacts: () => {},
    });

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        ReactiveFormsModule,
        MatMenu,
        MatMenuItem,
        MatMenuModule,
        DxRadioGroupModule,
        MockModule(DxDateBoxModule),
        MockModule(DxCheckBoxModule),
        MockModule(SharedContactsUiModule),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [AddressDetailsComponent],
      providers: [
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        {
          provide: NG_VALUE_ACCESSOR,
          useExisting: forwardRef(() => component),
          multi: true,
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddressDetailsComponent);
    component = fixture.componentInstance;
    component.order = mockOrder;
    orderBehaviorSubject$ = new Subject<OrderResponse>();
    const ordersFacade = TestBed.inject(OrdersFacade);
    ordersFacade.order$ = orderBehaviorSubject$.asObservable();
    orderBehaviorSubject$.next(mockOrder);
    selectedProjectBehaviorSubject$ = new Subject<ProcurementProjectResponse>();
    selectedProjectBehaviorSubject$.next(mockSelectedProject);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update form after order details have been received', () => {
    component.addressForm.patchValue = jasmine.createSpy('patchValue');
    component.erpJobCode = 'erpJobCode';

    orderBehaviorSubject$.next({
      accountNumber: 'account-no-1',
      billing: {
        address1: 'address-1',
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
        address1: 'address-1',
      } as CivicAddress,
      lastModified: new Date(),
      modifiedBy: 'modifiedBy',
      phaseType: 'Order',
      deliveryMethod: DeliveryMethodEnum.Delivery,
    });

    selectedProjectBehaviorSubject$.next({
      id: 'id',
      name: 'name',
      rootId: 'rootId',
      procurement: {
        erpJobCode: 'erpJobCode',
        estimator: 'estimator',
        projectManager: 'projectManager',
        accountProjectId: 'accountProjectId',
        internalProjectId: 'internalProjectId',
        suppliers: [],
      },
    });

    expect(component.addressForm.patchValue).toHaveBeenCalledWith(
      {
        contactEmails: ['contact-email-1'],
        requiredByDate: futureDate,
        internalNotes: 'internal-notes-1',
        glCode: 'glCode',
        deliveryMethod: DeliveryMethodEnum.Delivery,
      },
      { emitEvent: false }
    );
  });

  it('should populate the order contacts', () => {
    const expected = {
      id: 'order-2',
      status: { value: OrderStatusEnum.Draft },
      contactEmails: ['contact-1@email.com', 'contact-2@email.com'],
      delivery: {
        address1: 'delivery-address-1',
      },
      billing: {
        address1: 'billing-address-1',
      },
      erpSync: {
        vendorCode: 'vendorCode',
        erpJobCode: 'erpJobCode',
      },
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

  it('should set orderContacts$ to empty list when no contact was found', fakeAsync(() => {
    const ordersFacade = TestBed.inject(OrdersFacade);
    const fixture = TestBed.createComponent(AddressDetailsComponent);
    const component = fixture.componentInstance;
    component.order = mockOrder;
    ordersFacade.order$ = of({ contactEmails: null } as OrderResponse);

    fixture.detectChanges();
    tick(100);

    component.orderContacts$.subscribe((result) => {
      expect(result).toEqual([]);
    });
  }));

  it('should load contacts from state', fakeAsync(() => {
    const ordersFacade = TestBed.inject(OrdersFacade);
    const stateService = TestBed.inject(StateService);
    const fixture = TestBed.createComponent(AddressDetailsComponent);
    const component = fixture.componentInstance;
    component.order = mockOrder;
    ordersFacade.order$ = of(mockOrder);
    stateService.contacts$ = of(mockContacts);

    fixture.detectChanges();
    tick(100);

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
    const fixture = TestBed.createComponent(AddressDetailsComponent);
    const component = fixture.componentInstance;
    component.order = mockOrder;
    ordersFacade.order$ = of(mockOrder);
    stateService.contacts$ = of(mockContacts);

    fixture.detectChanges();
    tick(100);

    component.contactEmailsControl.setValue(['email-1']);

    expect(component.allContacts$).not.toBeNull();
    component.allContacts$.subscribe((result) => {
      expect(result.length).toEqual(1);
      expect(result[0].email).toEqual('email-2');
    });
  }));

  it('should set allContacts to empty list when no contact was found', fakeAsync(() => {
    const ordersFacade = TestBed.inject(OrdersFacade);
    const stateService = TestBed.inject(StateService);
    const fixture = TestBed.createComponent(AddressDetailsComponent);
    const component = fixture.componentInstance;
    component.order = mockOrder;
    ordersFacade.order$ = of(mockOrder);
    stateService.contacts$ = of(null);

    fixture.detectChanges();
    tick(100);

    component.allContacts$.subscribe((result) => {
      expect(result).toEqual([]);
    });
  }));

  it('should emit order details changed event when the form is changed and is not pristine', () => {
    const detailsChangedSpy = spyOn(component.detailsChanged, 'emit');
    component.order = mockOrder;

    component['setupAddressForm']();
    component.addressForm.markAsDirty();
    component.deliveryMethodControl.patchValue(component.deliveryMethods[1]);

    expect(detailsChangedSpy).toHaveBeenCalledWith(component.order);
  });

  it('onSelectedContactsChange() should update order form with extracted emails', () => {
    const contacts = <any>[{ email: 'abc@yahoo.com' }, { email: 'def@yahoo.com' }];

    component.onSelectedContactsChange(contacts);

    expect(component.addressForm.get('contactEmails').value).toEqual(contacts.map((c) => c.email));
  });

  it('should mark as dirty when contacts selection changed', () => {
    spyOn(component.addressForm.get('contactEmails'), 'markAsDirty');
    const contacts = <any>[{ email: 'abc@yahoo.com' }, { email: 'def@yahoo.com' }];

    component.onSelectedContactsChange(contacts);

    expect(component.addressForm.get('contactEmails').markAsDirty).toHaveBeenCalled();
  });

  it('should changeInternalNotesVisibility', () => {
    component.changeInternalNotesVisibility();
    expect(component.internalNotesVisible).toBeTrue();
  });

  it('should set the sameAddressIsCheck to true when the checkbox is check', () => {
    const ordersFacade = TestBed.inject(OrdersFacade);
    const fixture = TestBed.createComponent(AddressDetailsComponent);
    const component = fixture.componentInstance;
    component.order = mockOrder;
    ordersFacade.order$ = of(mockOrder);

    fixture.detectChanges();
    component.onSameAddressCheckChange({ value: true });

    expect(component.sameAddressIsCheck).toEqual(true);
  });

  describe('Order RequiredByDate', () => {
    beforeEach(async () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      const fixture = TestBed.createComponent(AddressDetailsComponent);
      const component = fixture.componentInstance;
      component.order = mockOrder;
      ordersFacade.order$ = of(mockOrder);

      fixture.detectChanges();
    });

    [
      { requiredDate: new Date('0001-01-01T00:00:00Z'), result: null },
      { requiredDate: new Date(), result: new Date() },
    ].forEach((data) => {
      it(`should display ${data.result} for order requiredByDate field if it has the value ${data.requiredDate}`, () => {
        mockOrder.requiredByDate = data.requiredDate;
        orderBehaviorSubject$.next(mockOrder);

        expect(component.order.requiredByDate).toEqual(data.result);
      });
    });

    it('should validate required by date', () => {
      component.isDraft = true;
      const error = component.requiredDateValidator(component.requiredByDateControl);
      expect(error).toEqual({ required: true });
    });

    it('should validate minDateValidator', () => {
      component.isDraft = true;
      component.requiredByDateControl.patchValue(new Date('2000-01-01'));
      const error = component.minDateValidator(component.requiredByDateControl);
      expect(error).toEqual({ futureDate: true });
    });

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

      it('requiredDateValidator should validate null, empty or whitespace control values', () => {
        component.isDraft = true;
        component.order = { status: OrderStatusEnum.Draft } as any;
        expect(component.requiredDateValidator(<any>data.control)).toEqual(data.result);
      });
    });

    it('should check if RequiredByDate missing', () => {
      component.isDraft = true;
      component.order = { status: OrderStatusEnum.Draft } as any;
      component.requiredByDateControl.patchValue(null);
      expect(component.isRequiredByDateMissing()).toBeTrue();
    });

    ['isSendSubmitted', 'isSyncSubmitted'].forEach((val) => {
      it('should check if requiredByDateIsNotInFuture', () => {
        component.isDraft = true;
        component[val] = true;
        component.requiredByDateControl.patchValue(new Date('2000-01-01'));
        expect(component.requiredByDateIsNotInFuture()).toBeTrue();
      });
    });
  });

  [
    {
      fullAddress: 'address-1 address-2 city state postalCode country',
      result: 'address-1 address-2 city state postalCode country',
    },
    {
      fullAddress: null,
      result: '--',
    },
  ].forEach((data) => {
    it('should return fullAddress or dashes', () => {
      spyOn(component, 'getFullAddress').and.returnValue(data.fullAddress);

      const result = component.getAddress('delivery');
      expect(result).toBe(data.result);
    });
  });

  describe('getFullAddress', () => {
    it('should return fullAddress', () => {
      component.order = { delivery: mockAddress } as any;
      const result = component.getFullAddress('delivery');
      expect(result).toBe('address-1 address-2 city state postalCode country');
    });

    it('should return null when fullAddress is empty', () => {
      component.order = {
        delivery: {
          address1: null,
          address2: null,
          stateProvince: null,
          city: null,
          postalCode: null,
          country: null,
        },
      } as any;

      const result = component.getFullAddress('delivery');
      expect(result).toBe(null);
    });
  });

  describe('Addresses Are Equal', () => {
    let mockSameAddress: CivicAddress;
    let mockBillingAddress: CivicAddress;
    let mockDeliveryAddress: CivicAddress;

    mockSameAddress = {
      address1: 'address-1',
      address2: 'address-2',
      stateProvince: 'state',
      city: 'city',
      postalCode: 'postalCode',
      country: 'country',
    } as CivicAddress;

    mockBillingAddress = {
      address1: 'billing-address-1',
      address2: 'billing-address-2',
      stateProvince: 'billing-state',
      city: 'billing-city',
      postalCode: 'billing-postalCode',
      country: 'billing-country',
    } as CivicAddress;

    mockDeliveryAddress = {
      address1: 'delivery-address-1',
      address2: 'delivery-address-2',
      stateProvince: 'delivery-state',
      city: 'delivery-city',
      postalCode: 'delivery-postalCode',
      country: 'delivery-country',
    } as CivicAddress;

    it('should set isCheck to ture when addresses are equal', () => {
      mockOrder.billing = mockOrder.delivery = mockSameAddress;

      let order: OrderResponse = mockOrder;
      let orderSubject$ = new BehaviorSubject(order);

      const ordersFacade = TestBed.inject(OrdersFacade);
      const fixture = TestBed.createComponent(AddressDetailsComponent);
      const component = fixture.componentInstance;
      component.order = mockOrder;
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
      const fixture = TestBed.createComponent(AddressDetailsComponent);
      const component = fixture.componentInstance;
      component.order = mockOrder;

      ordersFacade.order$ = orderSubject$.asObservable();

      fixture.detectChanges();
      component.addressesAreEqual();

      expect(component.isChecked).toEqual(false);
    });

    it('should set isCheck to false when addresses are null', () => {
      let order: OrderResponse = mockOrder;
      let orderSubject$ = new BehaviorSubject(order);

      const ordersFacade = TestBed.inject(OrdersFacade);
      const fixture = TestBed.createComponent(AddressDetailsComponent);
      const component = fixture.componentInstance;
      component.order = mockOrder;

      ordersFacade.order$ = orderSubject$.asObservable();

      Object.keys(mockOrder.billing).forEach((key) => {
        mockOrder.billing[key as keyof CivicAddress] = null;
      });

      Object.keys(mockOrder.delivery).forEach((key) => {
        mockOrder.delivery[key as keyof CivicAddress] = null;
      });

      fixture.detectChanges();
      component.addressesAreEqual();

      expect(component.isChecked).toEqual(false);
    });
  });

  [
    { control: { value: ['trimblecorp@net.com'] }, result: null },
    { control: { value: [] }, result: { required: true } },
    { control: null, result: { required: true } },
  ].forEach((data) => {
    it('contactEmailsValidator should validate required control values', () => {
      component.isSendSubmitted = true;

      expect(component.contactEmailsValidator(<any>data.control)).toEqual(data.result);
    });
  });

  it('should not show contact emails validator error message when contact emails are valid', () => {
    component.isSendSubmitted = true;
    component.contactSelectComponent.showRequiredValidatorError = true;

    component.contactEmailsValidator({ value: ['trimblecorp@net.com'] } as any);

    expect(component.contactSelectComponent.showRequiredValidatorError).toBeFalsy();
  });
});
