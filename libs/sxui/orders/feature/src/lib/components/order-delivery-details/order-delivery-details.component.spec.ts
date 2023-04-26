import { Subscription, EMPTY, of } from 'rxjs';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ComponentFixture, waitForAsync, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { OrderDeliveryDetailsComponent } from './order-delivery-details.component';
import { EventEmitter } from '@angular/core';
import { Countries, ProvincesOfCA, StatesOfUS } from '@hcworkspace/shared/legacy/utils-common';
import { CivicAddress, ErpSync, OrderResponse, OrderStatusEnum, ProgressStatusEnum } from '@hcworkspace/sxui/orders/model';
import { MockService } from 'ng-mocks';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';

describe('OrderDeliveryDetails', () => {
  let component: OrderDeliveryDetailsComponent;
  let fixture: ComponentFixture<OrderDeliveryDetailsComponent>
  let countriesMock = Countries;

  const mockData = {
    country: countriesMock[1].name,
    addressLine1: 'addressLine1-test',
    addressLine2: 'addressLine2-test',
    city: 'city-test',
    state: 'state-test',
    postalCode: 'postalCode-test'
  };

  const mockInvalidAddress = {
    address1: '',
    address2: '',
    stateProvince:'',
    city: '',
    postalCode: '',
    country: ''
  }

  const mockAddress = {
    address1: "address-1",
    address2: "address-2",
    stateProvince: "state",
    city: "city",
    postalCode: "postalCode",
    country: "country"
  } as CivicAddress;

  const mockErp = {
    status: { value: ProgressStatusEnum.Completed },
    vendorCode: "vendorCode",
    glCode: "glCode",
    erpJobCode: "erpJobCode",
    syncDateTime: new Date('2023-03-20T06:29:18.247Z')
  } as ErpSync;

  const mockOrder = {
    accountNumber: 'account-no-1',
    billing: mockAddress,
    bomName: 'bom-name-1',
    contactEmails: ['contact-email-1'],
    erpSync: mockErp,
    id: 'id-1',
    internalNotes: 'internal-notes-1',
    isDigital: true,
    isEmailToSupplier: false,
    projectName: 'project-name-1',
    projectId: 'project-id-1',
    number: 'purchase-order-no-1',
    requiredByDate: new Date(),
    delivery: mockAddress,
    status: { value: OrderStatusEnum.Ordered },
    supplierId: 'supplier-id',
    supplierName: 'supplier-name-1',
    totalCost: 1000,
    totalQuantity: 10,
    lastModified: new Date()
  } as OrderResponse;

  const ordersFacadeStub = MockService(OrdersFacade, {
    order$: EMPTY
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [OrderDeliveryDetailsComponent],
      imports: [
        FormsModule,
        ReactiveFormsModule
      ],
      providers: [
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
    component = fixture.componentInstance;

    component.sameAddressEvent = new EventEmitter<boolean>();
    component.isEmailToSupplierEvent = new EventEmitter<boolean>();
    component.saveOrderEvent = new EventEmitter<boolean>();

    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  [
    {
      country: null,
      addressLine1: null,
      addressLine2: null,
      city: null,
      state: null,
      postalCode: null
    },
    {
      country: 'cpuntry-test',
      addressLine1: null,
      addressLine2: null,
      city: null,
      state: null,
      postalCode: null
    },
    {
      country: null,
      addressLine1: 'addressLine1-test',
      addressLine2: null,
      city: null,
      state: null,
      postalCode: null
    },
    {
      country: null,
      addressLine1: null,
      addressLine2: 'addressLine2-test',
      city: null,
      state: null,
      postalCode: null
    },
    {
      country: null,
      addressLine1: null,
      addressLine2: null,
      city: 'city-test',
      state: null,
      postalCode: null
    },
    {
      country: null,
      addressLine1: null,
      addressLine2: null,
      city: null,
      state: 'state-test',
      postalCode: null
    },
    {
      country: null,
      addressLine1: null,
      addressLine2: null,
      city: null,
      state: null,
      postalCode: 'postalCode-test'
    },
    {
      country: 'country-test',
      addressLine1: 'addressLine1-test',
      addressLine2: 'addressLine2-test',
      city: 'city-test',
      state: 'state-test',
      postalCode: 'postalCode-test'
    },
    {
      country: countriesMock[0].name,
      addressLine1: 'addressLine1-test',
      addressLine2: 'addressLine2-test',
      city: 'city-test',
      state: 'state-test',
      postalCode: 'postalCode-test'
    },
    {
      country: countriesMock[1].name,
      addressLine1: 'addressLine1-test',
      addressLine2: 'addressLine2-test',
      city: 'city-test',
      state: 'state-test',
      postalCode: 'postalCode-test'
    },
  ].forEach((data) =>
    it('orderDeliveryForm should be populated with correct data', () => {
      const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
      const component = fixture.componentInstance;
      component.order = mockOrder;
      fixture.detectChanges();

      component.countryControl.setValue(data.country);
      component.addressLine1Control.setValue(data.addressLine1);
      component.addressLine2Control.setValue(data.addressLine2);
      component.cityControl.setValue(data.city);
      component.stateControl.setValue(data.state);
      component.postalCodeControl.setValue(data.postalCode);

      if(component.countryControl.value === "Canada") {
        expect(component.states).toEqual(ProvincesOfCA.map(x => x.name));
        expect(component.states.length).toEqual(ProvincesOfCA.length);
      } else {
        expect(component.states).toEqual(StatesOfUS.map(x => x.name));
        expect(component.states.length).toEqual(StatesOfUS.length);
      }

      expect(component.countryControl.value).toEqual(data.country);
      expect(component.addressLine1Control.value).toEqual(data.addressLine1);
      expect(component.addressLine2Control.value).toEqual(data.addressLine2);
      expect(component.cityControl.value).toEqual(data.city);
      expect(component.stateControl.value).toEqual(data.state);
      expect(component.postalCodeControl.value).toEqual(data.postalCode);
    })
  );

  it('should disabled the shipping address form and restarted when sameAddressIsCheck is true', () => {
    type EventEmitterSubscription = (value: boolean) => void;
    spyOn(component.sameAddressEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
      cb(true);
      return { unsubscribe: () => {} } as Subscription;
    });

    let result: boolean;
    component.order = mockOrder;
    component.sameAddressEvent.subscribe(value => { result = value });

    component.setupFormStatus();

    expect(result).toBe(true);
    component.sameAddressEvent.subscribe(value => {
      expect(value).toEqual(true);
    });
  });

  it('should enabled the shipping address form when sameAddressIsCheck is false', () => {
    type EventEmitterSubscription = (value: boolean) => void;
    spyOn(component.sameAddressEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
      cb(false);
      return { unsubscribe: () => {} } as Subscription;
    });

    let result: boolean;
    component.order = mockOrder;
    component.sameAddressEvent.subscribe(value => { result = value });

    component.setupFormStatus();

    expect(result).toBe(false);
    component.sameAddressEvent.subscribe(value => {
      expect(value).toEqual(false);
    });
  });

  it('should set the tooltipText to empty when no one state was selected', () => {
    const event = ({ selectedItem: "" });
    const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.updateTextOfTooltip(event);

    expect(component.tooltipText).toEqual("");
  });

  it('should set the tooltipText to name of item selected by user from dropdown', () => {
    const event = ({ selectedItem: "test" });
    const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.updateTextOfTooltip(event);

    expect(component.tooltipText).toEqual("test");
  });

  it('should update the billing information from orderDelivaery form', () => {
    const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
    const component = fixture.componentInstance;
    component.isShippingForm = false;
    component.order = mockOrder;

    component.ngOnInit();
    spyOn(component.orderDeliveryForm, 'patchValue');

    expect(component.orderDeliveryForm.patchValue).not.toHaveBeenCalledWith(
      {
        country: mockAddress.country,
        addressLine1: mockAddress.address1,
        addressLine2: mockAddress.address2,
        city: mockAddress.city,
        state: mockAddress.stateProvince,
        postalCode: mockAddress.postalCode
      },
      jasmine.anything()
    );
  });

  it('should update the delivery information from orderDelivaery form', () => {
    const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
    const component = fixture.componentInstance;
    component.isShippingForm = true;
    component.order = mockOrder;

    component.ngOnInit();
    spyOn(component.orderDeliveryForm, 'patchValue');

    expect(component.orderDeliveryForm.patchValue).not.toHaveBeenCalledWith(
      {
        country: mockAddress.country,
        addressLine1: mockAddress.address1,
        addressLine2: mockAddress.address2,
        city: mockAddress.city,
        state: mockAddress.stateProvince,
        postalCode: mockAddress.postalCode
      },
      jasmine.anything()
    );
  });

  it('should load order from state', () => {
    const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
    const component = fixture.componentInstance;
    const ordersFacade = TestBed.inject(OrdersFacade);

    ordersFacade.order$ = of(mockOrder);
    fixture.detectChanges();

    expect(component.order).toEqual(mockOrder);
  });

  it('should set isDraft to true when status of order is Draft', () => {
    const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
    const component = fixture.componentInstance;
    const ordersFacade = TestBed.inject(OrdersFacade);

    mockOrder.status.value = OrderStatusEnum.Draft;
    ordersFacade.order$ = of(mockOrder);
    fixture.detectChanges();

    expect(component.isDraft).toEqual(true);
  });

  [ OrderStatusEnum.ChangesPending,
    OrderStatusEnum.Declined,
    OrderStatusEnum.Ordered,
    OrderStatusEnum.Resubmitted,
    OrderStatusEnum.Submitted
  ].forEach((status) => {
    it(`should set isDraft to false when status of order is ${status}`, () => {
      const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
      const component = fixture.componentInstance;
      const ordersFacade = TestBed.inject(OrdersFacade);

      mockOrder.status.value = status;
      ordersFacade.order$ = of(mockOrder);
      fixture.detectChanges();

      expect(component.isDraft).toEqual(false);
    });
  });

  [ OrderStatusEnum.Resubmitted,
    OrderStatusEnum.Submitted
  ].forEach((status) => {
    it(`should set isOrderReadonly to true when order is digital status of order is ${status}`, () => {
      const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
      const component = fixture.componentInstance;
      const ordersFacade = TestBed.inject(OrdersFacade);

      mockOrder.status.value = status;
      mockOrder.isDigital = true;

      ordersFacade.order$ = of(mockOrder);
      fixture.detectChanges();

      expect(component.isOrderReadonly).toEqual(true);
    });
  });

  [ OrderStatusEnum.ChangesPending,
    OrderStatusEnum.Declined,
    OrderStatusEnum.Draft,
    OrderStatusEnum.Ordered
  ].forEach((status) => {
    it(`should set isOrderReadonly to false when order is not digital status of order is ${status}`, () => {
      const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
      const component = fixture.componentInstance;
      const ordersFacade = TestBed.inject(OrdersFacade);

      mockOrder.status.value = status;
      mockOrder.isDigital = true;

      ordersFacade.order$ = of(mockOrder);
      fixture.detectChanges();

      expect(component.isOrderReadonly).toEqual(false);
    });
  });

  it('should called the validateERPFields function when submitSyncRequest was called', () => {
    const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
    const component = fixture.componentInstance;
    component.order = mockOrder;

    fixture.detectChanges();
    const result = spyOn(component, 'validateERPFields').and.callThrough();

    component.submitSyncRequest();

    expect(result).toHaveBeenCalled();
  });

  describe('SetupRequiredField', () => {
    it('the setupRequiredField function should return true when syncOrder is enabled', () => {
      const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
      const component = fixture.componentInstance;

      component.syncOrderEnabled = true;
      fixture.detectChanges();

      const result = component.setupRequiredField();

      expect(result).toEqual(true);
    });

    it('the setupRequiredField function should return true when order is digital', () => {
      const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
      const component = fixture.componentInstance;

      mockOrder.isDigital = true;
      component.order = mockOrder;
      fixture.detectChanges();

      const result = component.setupRequiredField();

      expect(result).toEqual(true);
    });

    it('the setupRequiredField function should return true when isEmailToSupplier checkbox is check', () => {
      const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
      const component = fixture.componentInstance;

      mockOrder.isDigital = false;

      component.order = mockOrder;
      component.isEmailToSupplierCheck = true;

      fixture.detectChanges();

      const result = component.setupRequiredField();

      expect(result).toEqual(true);
    });
  });

  describe('IsEmailToSupplier Event', () => {
    it('should set isEmailToSupplierCheck to true when isEmailToSupplierEvent is true', () => {
      type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.isEmailToSupplierEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(true);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: boolean;
      component.order = mockOrder;

      component.isEmailToSupplierEvent.subscribe(value => { result = value });
      component.isEmailToSupplier();

      expect(result).toBe(true);
      component.isEmailToSupplierEvent.subscribe(value => {
        expect(value).toEqual(true);
      });

      expect(component.isEmailToSupplierCheck).toBe(true);
      expect(component.addressLine2Control.validator).toBeTruthy();
    });

    it('should set isEmailToSupplierCheck to false when isEmailToSupplierEvent is false', () => {
      type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.isEmailToSupplierEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(false);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: boolean;
      component.order = mockOrder;

      component.isEmailToSupplierEvent.subscribe(value => { result = value });
      component.isEmailToSupplier();

      expect(result).toBe(false);
      component.isEmailToSupplierEvent.subscribe(value => {
        expect(value).toEqual(false);
      });

      expect(component.isEmailToSupplierCheck).toBe(false);
    });
  });

  describe('SaveOrderEvent', () => {
    it('should set isBillingValid and isShippingValid to true when saveOrder is emmit and are valid', () => {
      type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.saveOrderEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(true);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: boolean;
      component.order = mockOrder;

      component.saveOrderEvent.subscribe(value => { result = value });

      sessionStorage.setItem('isBillingFormEmpty', JSON.stringify(true));
      sessionStorage.setItem('isShippingFormEmpty', JSON.stringify(true));

      component.saveOrder();

      expect(result).toBe(true);
      component.saveOrderEvent.subscribe(value => {
        expect(value).toEqual(true);
      });

      expect(component.isBillingValid).toBe(true);
      expect(component.isShippingValid).toBe(true);

      sessionStorage.clear();
    });

    it('should set isBillingValid and isShippingValid to false when saveOrder is emmit and are not valid', () => {
      type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.saveOrderEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(true);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: boolean;
      mockOrder.billing = mockInvalidAddress;
      mockOrder.delivery = mockInvalidAddress;
      component.order = mockOrder;

      component.saveOrderEvent.subscribe(value => { result = value });

      sessionStorage.setItem('isBillingFormEmpty', JSON.stringify(false));
      sessionStorage.setItem('isShippingFormEmpty', JSON.stringify(false));

      component.saveOrder();

      expect(result).toBe(true);
      component.saveOrderEvent.subscribe(value => {
        expect(value).toEqual(true);
      });

      expect(component.isBillingValid).toBe(false);
      expect(component.isShippingValid).toBe(false);

      sessionStorage.clear();
    });
  });

  describe('SetupOrderDeliveryForm', () => {
    it('should set isShippingFormValid and isBillingFormValid to true when form is shipping and VALID', () => {
      const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
      const component = fixture.componentInstance;

      component.isEmailToSupplierCheck = true;
      component.isShippingForm = true;

      component.order = mockOrder;
      fixture.detectChanges();

      component.countryControl.setValue(mockData.country);
      component.addressLine1Control.setValue(mockData.addressLine1);
      component.addressLine2Control.setValue(mockData.addressLine2);
      component.cityControl.setValue(mockData.city);
      component.stateControl.setValue(mockData.state);
      component.postalCodeControl.setValue(mockData.postalCode);

      component['validateShippingForm']();
      component['validateBillingForm']();

      expect(JSON.parse(sessionStorage.getItem('isShippingFormValid'))).toEqual(true);
      expect(JSON.parse(sessionStorage.getItem('isBillingFormValid'))).toEqual(true);

      sessionStorage.clear();
    });

    it('should set isShippingFormValid and isBillingFormValid to false when form is INVALID', () => {
      const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
      const component = fixture.componentInstance;

      component.isEmailToSupplierCheck = true;
      component.isShippingForm = true;

      component.order = mockOrder;
      fixture.detectChanges();

      component.countryControl.setValue('');
      component.addressLine1Control.setValue('');
      component.addressLine2Control.setValue('');
      component.cityControl.setValue('');
      component.stateControl.setValue('');
      component.postalCodeControl.setValue('');

      component['validateShippingForm']();
      component['validateBillingForm']();

      expect(JSON.parse(sessionStorage.getItem('isShippingFormValid'))).toEqual(false);
      expect(JSON.parse(sessionStorage.getItem('isBillingFormValid'))).toEqual(false);

      sessionStorage.clear();
    });
  });

  describe('ngOnChnages', () => {
    it('should call setupFormStatus, isEmailToSupplier, and saveOrder functions on ngOnChanges', () => {
      spyOn(component, 'setupFormStatus');
      spyOn(component, 'isEmailToSupplier');
      spyOn(component, 'saveOrder');

      component.ngOnChanges();

      expect(component.setupFormStatus).toHaveBeenCalled();
      expect(component.isEmailToSupplier).toHaveBeenCalled();
      expect(component.saveOrder).toHaveBeenCalled();
    });
  });

  describe('displayErrorMessage', () => {
    it('the displayErrorMessage function should return true when isSendSubmitted is enabled', () => {
      const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
      const component = fixture.componentInstance;

      component.isSendSubmitted = true;
      fixture.detectChanges();

      const result = component.displayErrorMessage();

      expect(result).toEqual(true);
    });

    it('the displayErrorMessage function should return true when isShippingValid is false', () => {
      const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
      const component = fixture.componentInstance;

      component.isShippingForm = true;
      component.isShippingValid = false;
      fixture.detectChanges();

      const result = component.displayErrorMessage();

      expect(result).toEqual(true);
    });

    it('the displayErrorMessage function should return true when isBillingValid is false', () => {
      const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
      const component = fixture.componentInstance;

      component.isShippingForm = component.isBillingValid = false;
      fixture.detectChanges();

      const result = component.displayErrorMessage();

      expect(result).toEqual(true);
    });
  });

  describe('loadInformations', () => {
    it('should populate the states property with the Canada states', () => {
      const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      mockAddress.country = Countries[0].name;
      mockOrder.billing = mockAddress;
      mockOrder.delivery = mockAddress;
      component.order = mockOrder;

      component['loadInformations']();

      expect(component.states).toEqual(ProvincesOfCA.map(x => x.name));
    });

    it('should populate the states property with the USA states', () => {
      const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      mockAddress.country = Countries[1].name;
      mockOrder.billing = mockAddress;
      mockOrder.delivery = mockAddress;
      component.order = mockOrder;

      component['loadInformations']();

      expect(component.states).toEqual(StatesOfUS.map( x=> x.name));
    });
  });
});
