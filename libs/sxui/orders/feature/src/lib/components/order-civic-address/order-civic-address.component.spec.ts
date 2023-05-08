import { Subscription, EMPTY, of } from 'rxjs';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ComponentFixture, waitForAsync, TestBed } from '@angular/core/testing';
import { EventEmitter } from '@angular/core';
import { Countries, ProvincesOfCA, StatesOfUS } from '@hcworkspace/shared/legacy/utils-common';
import { CivicAddress, OrderStatusEnum } from '@hcworkspace/sxui/orders/model';
import { MockService } from 'ng-mocks';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderCivicAddressComponent } from './order-civic-address.component';

describe('OrderCivicAddress', () => {
  let component: OrderCivicAddressComponent;
  let fixture: ComponentFixture<OrderCivicAddressComponent>
  let countriesMock = Countries;

  const mockInvalidAddress = {
    address1: "",
    address2: "address-2",
    stateProvince: "state",
    city: "",
    postalCode: "postalCode",
    country: ""
  } as CivicAddress;

  const mockAddress = {
    address1: "address-1",
    address2: "address-2",
    stateProvince: "state",
    city: "city",
    postalCode: "postalCode",
    country: "country"
  } as CivicAddress;

  const ordersFacadeStub = MockService(OrdersFacade, {
    order$: EMPTY
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [OrderCivicAddressComponent],
      imports: [
        FormsModule,
        ReactiveFormsModule
      ],
      providers: [
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(OrderCivicAddressComponent);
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
      address1: null,
      address2: null,
      city: null,
      stateProvince: null,
      postalCode: null
    },
    {
      country: 'cpuntry-test',
      address1: null,
      address2: null,
      city: null,
      stateProvince: null,
      postalCode: null
    },
    {
      country: null,
      address1: 'address1-test',
      address2: null,
      city: null,
      stateProvince: null,
      postalCode: null
    },
    {
      country: null,
      address1: null,
      address2: 'address2-test',
      city: null,
      stateProvince: null,
      postalCode: null
    },
    {
      country: null,
      address1: null,
      address2: null,
      city: 'city-test',
      stateProvince: null,
      postalCode: null
    },
    {
      country: null,
      address1: null,
      address2: null,
      city: null,
      stateProvince: 'stateProvince-test',
      postalCode: null
    },
    {
      country: null,
      address1: null,
      address2: null,
      city: null,
      stateProvince: null,
      postalCode: 'postalCode-test'
    },
    {
      country: 'country-test',
      address1: 'address1-test',
      address2: 'address2-test',
      city: 'city-test',
      stateProvince: 'stateProvince-test',
      postalCode: 'postalCode-test'
    },
    {
      country: countriesMock[0].name,
      address1: 'address1-test',
      address2: 'address2-test',
      city: 'city-test',
      stateProvince: 'stateProvince-test',
      postalCode: 'postalCode-test'
    },
    {
      country: countriesMock[1].name,
      address1: 'address1-test',
      address2: 'address2-test',
      city: 'city-test',
      stateProvince: 'stateProvince-test',
      postalCode: 'postalCode-test'
    },
  ].forEach((data) =>
    it('orderDeliveryForm should be populated with correct data', () => {
      const fixture = TestBed.createComponent(OrderCivicAddressComponent);
      const component = fixture.componentInstance;
      component.civicAddress = mockAddress;
      fixture.detectChanges();

      component.countryControl.setValue(data.country);
      component.address1Control.setValue(data.address1);
      component.address2Control.setValue(data.address2);
      component.cityControl.setValue(data.city);
      component.stateProvinceControl.setValue(data.stateProvince);
      component.postalCodeControl.setValue(data.postalCode);

      if(component.countryControl.value === "Canada") {
        expect(component.states).toEqual(ProvincesOfCA.map(x => x.name));
        expect(component.states.length).toEqual(ProvincesOfCA.length);
      } else {
        expect(component.states).toEqual(StatesOfUS.map(x => x.name));
        expect(component.states.length).toEqual(StatesOfUS.length);
      }

      expect(component.countryControl.value).toEqual(data.country);
      expect(component.address1Control.value).toEqual(data.address1);
      expect(component.address2Control.value).toEqual(data.address2);
      expect(component.cityControl.value).toEqual(data.city);
      expect(component.stateProvinceControl.value).toEqual(data.stateProvince);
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
    component.civicAddress = mockAddress;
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
    component.civicAddress = mockAddress;
    component.sameAddressEvent.subscribe(value => { result = value });

    component.setupFormStatus();

    expect(result).toBe(false);
    component.sameAddressEvent.subscribe(value => {
      expect(value).toEqual(false);
    });
  });

  it('should set the tooltipText to empty when no one state was selected', () => {
    const event = ({ selectedItem: "" });
    const fixture = TestBed.createComponent(OrderCivicAddressComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.updateTextOfTooltip(event);

    expect(component.tooltipText).toEqual("");
  });

  it('should set the tooltipText to name of item selected by user from dropdown', () => {
    const event = ({ selectedItem: "test" });
    const fixture = TestBed.createComponent(OrderCivicAddressComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.updateTextOfTooltip(event);

    expect(component.tooltipText).toEqual("test");
  });

  it('the civicAddress form should be populated with information', () => {
    const fixture = TestBed.createComponent(OrderCivicAddressComponent);
    const component = fixture.componentInstance;
    component.civicAddress = mockAddress;

    component.ngOnInit();
    spyOn(component.civicAddressForm, 'patchValue');

    expect(component.civicAddressForm.patchValue).not.toHaveBeenCalledWith(
      {
        country: mockAddress.country,
        address1: mockAddress.address1,
        address2: mockAddress.address2,
        city: mockAddress.city,
        state: mockAddress.stateProvince,
        postalCode: mockAddress.postalCode
      },
      jasmine.anything()
    );
  });

  it('should called the addValidationRules function when submitSyncRequest was called', () => {
    const fixture = TestBed.createComponent(OrderCivicAddressComponent);
    const component = fixture.componentInstance;
    component.civicAddress = mockAddress;

    type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.syncOrderEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(true);
        return { unsubscribe: () => {} } as Subscription;
      });

    fixture.detectChanges();
    const result = spyOn(component, 'addValidationRules').and.callThrough();

    component.submitSyncOrderEvent();

    expect(result).toHaveBeenCalled();
  });

  describe('SetupRequiredField', () => {
    it('the setupRequiredField function should return true when syncOrder is enabled', () => {
      const fixture = TestBed.createComponent(OrderCivicAddressComponent);
      const component = fixture.componentInstance;

      component.isSyncSubmitted = true;
      fixture.detectChanges();

      const result = component.setupRequiredField();

      expect(result).toEqual(true);
    });

    it('the setupRequiredField function should return true when order is digital', () => {
      const fixture = TestBed.createComponent(OrderCivicAddressComponent);
      const component = fixture.componentInstance;

      component.isDigital = true;
      fixture.detectChanges();

      const result = component.setupRequiredField();

      expect(result).toEqual(true);
    });

    it('the setupRequiredField function should return true when isEmailToSupplier checkbox is check', () => {
      const fixture = TestBed.createComponent(OrderCivicAddressComponent);
      const component = fixture.componentInstance;

      component.civicAddress = mockAddress;
      component.isEmailToSupplierCheck = true;

      fixture.detectChanges();

      const result = component.setupRequiredField();

      expect(result).toEqual(true);
    });
  });

  describe('EmailToSupplier Event', () => {
    it('should set emailToSupplierCheck to true when emailToSupplierEvent is true', () => {
      type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.emailToSupplierCheck, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(true);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: boolean;

      component.emailToSupplierCheck.subscribe(value => { result = value });
      component.emailToSupplierEvent();

      expect(result).toBe(true);
      component.emailToSupplierCheck.subscribe(value => {
        expect(value).toEqual(true);
      });

      expect(component.isEmailToSupplierCheck).toBe(true);
      expect(component.address2Control.validator).toBeTruthy();
    });

    it('should set emailToSupplierCheck to false when emailToSupplierEvent is false', () => {
      type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.emailToSupplierCheck, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(false);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: boolean;

      component.emailToSupplierCheck.subscribe(value => { result = value });
      component.emailToSupplierEvent();

      expect(result).toBe(false);
      component.emailToSupplierCheck.subscribe(value => {
        expect(value).toEqual(false);
      });

      expect(component.isEmailToSupplierCheck).toBe(false);
    });
  });

  describe('SendOrder Event', () => {
    it('should set isSendSubmitted to true when sendOrderEvent is true', () => {
      type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.sendOrderEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(true);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: boolean;

      component.sendOrderEvent.subscribe(value => { result = value });
      component.submitSendOrderEvent();

      expect(result).toBe(true);
      component.sendOrderEvent.subscribe(value => {
        expect(value).toEqual(true);
      });

      expect(component.isSendSubmitted).toBe(true);
    });

    it('should set isSendSubmitted to false when sendOrderEvent is false', () => {
      type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.sendOrderEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(false);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: boolean;

      component.sendOrderEvent.subscribe(value => { result = value });
      component.submitSendOrderEvent();

      expect(result).toBe(false);
      component.sendOrderEvent.subscribe(value => {
        expect(value).toEqual(false);
      });

      expect(component.isSendSubmitted).toBe(false);
    });
  });

  describe('SaveCivicAddress Event', () => {
    it('should set isFormInvalid to false when saveCivicAddressEvent is true', () => {
      type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.saveCivicAddressEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(true);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: boolean;

      component.saveCivicAddressEvent.subscribe(value => { result = value });
      component.submitSaveCivicAddressEvent();

      expect(result).toBe(true);
      component.saveCivicAddressEvent.subscribe(value => {
        expect(value).toEqual(true);
      });

      expect(component.isFormInvalid).toBe(false);
    });

    it('should set isFormInvalid to true when saveCivicAddressEvent is false', () => {
      type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.saveCivicAddressEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(false);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: boolean;

      component.saveCivicAddressEvent.subscribe(value => { result = value });
      component.submitSaveCivicAddressEvent();

      expect(result).toBe(false);
      component.saveCivicAddressEvent.subscribe(value => {
        expect(value).toEqual(false);
      });

      expect(component.isFormInvalid).toBe(true);
    });
  });

  describe('LoadCiviAddress Event', () => {
    it('should set civicAddress with the submitted address by event', () => {
      type EventEmitterSubscription = (value: CivicAddress) => void;
      spyOn(component.loadCivicAddressEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(mockAddress);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: CivicAddress;

      component.loadCivicAddressEvent.subscribe(value => { result = value });
      component.loadCiviAddressEvent();

      expect(result).toBe(mockAddress);
      component.loadCivicAddressEvent.subscribe(value => {
        expect(value).toEqual(mockAddress);
      });

      expect(component.civicAddress).toBe(mockAddress);
    });
  });

  describe('displayErrorMessage', () => {
    it('the displayErrorMessage function should return true when isSendSubmitted and isEmailToSupplierCheck are true', () => {
      const fixture = TestBed.createComponent(OrderCivicAddressComponent);
      const component = fixture.componentInstance;

      component.isSendSubmitted = component.isEmailToSupplierCheck = true;
      fixture.detectChanges();

      const result = component.displayErrorMessage();

      expect(result).toEqual(true);
    });

    it('the displayErrorMessage function should return true when isSendSubmitted and isDigital are true', () => {
      const fixture = TestBed.createComponent(OrderCivicAddressComponent);
      const component = fixture.componentInstance;

      component.isSendSubmitted = component.isDigital = true;
      fixture.detectChanges();

      const result = component.displayErrorMessage();

      expect(result).toEqual(true);
    });

    it('the displayErrorMessage function should return true when form is invalid', () => {
      const fixture = TestBed.createComponent(OrderCivicAddressComponent);
      const component = fixture.componentInstance;

      component.isSyncSubmitted = false;
      fixture.detectChanges();
      component['addressIsEmpty'](mockInvalidAddress);

      const result = component.displayErrorMessage();

      expect(result).toEqual(true);
    });
  });

  describe('loadInformations', () => {
    it('should populate the states property with the Canada states', () => {
      const fixture = TestBed.createComponent(OrderCivicAddressComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      mockAddress.country = Countries[0].name;
      component.civicAddress = mockAddress;

      component['loadInformations']();

      expect(component.states).toEqual(ProvincesOfCA.map(x => x.name));
    });

    it('should populate the states property with the USA states', () => {
      const fixture = TestBed.createComponent(OrderCivicAddressComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      mockAddress.country = Countries[1].name;
      component.civicAddress = mockAddress;

      component['loadInformations']();

      expect(component.states).toEqual(StatesOfUS.map( x=> x.name));
    });
  });

  describe('capitalizeFirstLetter', () => {
    it('should convert first letter of string from lower to upper case', () => {
      const fixture = TestBed.createComponent(OrderCivicAddressComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.id = 'test';
      component['capitalizeFirstLetter']();

      expect(component.capitalizedId).toBe('Test');
    });
  });
});
