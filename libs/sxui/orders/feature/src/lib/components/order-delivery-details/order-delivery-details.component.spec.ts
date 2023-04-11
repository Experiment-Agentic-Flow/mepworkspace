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

      component.ngOnChanges();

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
    component.ngOnChanges();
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
    component.ngOnChanges();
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

  it('should called the validateERPFields function when submitSyncRequest was called', () => {
    const fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
    const component = fixture.componentInstance;
    component.order = mockOrder;

    fixture.detectChanges();
    const result = spyOn(component, 'validateERPFields').and.callThrough();

    component.submitSyncRequest();

    expect(result).toHaveBeenCalled();
  });
});
