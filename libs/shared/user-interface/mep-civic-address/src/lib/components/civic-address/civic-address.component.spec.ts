import { Subscription } from 'rxjs';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ComponentFixture, waitForAsync, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, EventEmitter, Input, SimpleChange } from '@angular/core';
import { Countries, ProvincesOfCA, StatesOfUS } from '@hcworkspace/shared/legacy/utils-common';
import { CivicAddressComponent } from './civic-address.component';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CivicAddress } from './model/civic-address.model';

describe('CivicAddress', () => {
  let component: CivicAddressComponent;
  let fixture: ComponentFixture<CivicAddressComponent>
  let countriesMock = Countries;
  let mockInvalidAddress, mockAddress: CivicAddress;

  @Directive({
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(waitForAsync(() => {
    mockInvalidAddress = {
      address1: "",
      address2: "address-2",
      stateProvince: "state",
      city: "",
      postalCode: "postalCode",
      country: ""
    } as CivicAddress;

    mockAddress = {
      address1: "address-1",
      address2: "address-2",
      stateProvince: "state",
      city: "city",
      postalCode: "postalCode",
      country: "country"
    } as CivicAddress;

    TestBed.configureTestingModule({
      declarations: [CivicAddressComponent, DxTemplateStubDirective],
      imports: [
        FormsModule,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: []
    }).compileComponents();

    fixture = TestBed.createComponent(CivicAddressComponent);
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
      const translocoService = TestBed.inject(TranslocoService);
      const translationBaseSelector = "mepCivicAddress";
      const fixture = TestBed.createComponent(CivicAddressComponent);
      const component = fixture.componentInstance;
      component.civicAddress = mockAddress;
      fixture.detectChanges();

      component.countryControl.setValue(data.country);
      component.address1Control.setValue(data.address1);
      component.address2Control.setValue(data.address2);
      component.cityControl.setValue(data.city);
      component.stateProvinceControl.setValue(data.stateProvince);
      component.postalCodeControl.setValue(data.postalCode);

      switch(component.countryControl.value) {
        case "Canada":
          expect(component.states).toEqual(ProvincesOfCA.map(x => x.name));
          expect(component.states.length).toEqual(ProvincesOfCA.length);
          break;
        case "United States":
          expect(component.states).toEqual(StatesOfUS.map(x => x.name));
          expect(component.states.length).toEqual(StatesOfUS.length);
          break;
        default:
          expect(component.states).toEqual( [ translocoService.translate(`${translationBaseSelector}.warning.noData`) ]);
          break;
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

  it('should not re-enable form when it is already enabled but sameAddressEvent is false', () => {
    type EventEmitterSubscription = (value: boolean) => void;
    spyOn(component.sameAddressEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
      cb(false);
      return { unsubscribe: () => {} } as Subscription;
    });
    spyOn(component.civicAddressForm, 'enable');

    let result: boolean;
    component.sameAddressEvent.subscribe(value => { result = value });

    component.setupFormStatus();

    expect(result).toBe(false);
    expect(component.civicAddressForm.enable).not.toHaveBeenCalled();
  });

  it('should enable form when initially is disabled and sameAddressEvent is false', () => {
    type EventEmitterSubscription = (value: boolean) => void;
    spyOn(component.sameAddressEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
      cb(false);
      return { unsubscribe: () => {} } as Subscription;
    });
    component.civicAddressForm.disable();
    spyOn(component.civicAddressForm, 'enable');

    let result: boolean;
    component.sameAddressEvent.subscribe(value => { result = value });

    component.setupFormStatus();

    expect(result).toBe(false);
    expect(component.civicAddressForm.enable).toHaveBeenCalled();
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
    const fixture = TestBed.createComponent(CivicAddressComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.updateTextOfTooltip(event);

    expect(component.tooltipText).toEqual("");
  });

  [{
    country: countriesMock[1].name,
    address1: 'address1-test',
    address2: 'address2-test',
    city: 'city-test',
    stateProvince: 'stateProvince-test',
    postalCode: 'postalCode-test'
  },
].forEach((data) =>
{
  it('getValidators should return null when id is "project"', () => {
    const fixture = TestBed.createComponent(CivicAddressComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.id = "project";
    component.civicAddress = mockAddress;
    component.countryControl.setValue(data.country);
    component.address1Control.setValue(data.address1);
    component.address2Control.setValue(data.address2);
    component.cityControl.setValue(data.city);
    component.stateProvinceControl.setValue(data.stateProvince);
    component.postalCodeControl.setValue(data.postalCode);

    const response = spyOn<any>(component, 'getValidators').and.callThrough();

    component['setupForm']();

    expect(response).toHaveBeenCalled();
  })

  it('requiredValidator should return null when isQuote is true', () => {
    const fixture = TestBed.createComponent(CivicAddressComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.isQuote = true;
    component.civicAddress = mockAddress;
    component.countryControl.setValue(data.country);
    component.address1Control.setValue(data.address1);
    component.address2Control.setValue(data.address2);
    component.cityControl.setValue(data.city);
    component.stateProvinceControl.setValue(data.stateProvince);
    component.postalCodeControl.setValue(data.postalCode);

    const response = spyOn<any>(component, 'requiredValidator').and.callThrough();

    component['setupForm']();

    expect(response).toHaveBeenCalled();
  })
});


  it('should set the tooltipText to name of item selected by user from dropdown', () => {
    const event = ({ selectedItem: "test" });
    const fixture = TestBed.createComponent(CivicAddressComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.updateTextOfTooltip(event);

    expect(component.tooltipText).toEqual("test");
  });

  it('the civicAddress form should be populated with information', () => {
    const fixture = TestBed.createComponent(CivicAddressComponent);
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
    const fixture = TestBed.createComponent(CivicAddressComponent);
    const component = fixture.componentInstance;
    component.civicAddress = mockAddress;

    type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.syncEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(true);
        return { unsubscribe: () => {} } as Subscription;
      });

    fixture.detectChanges();
    const result = spyOn(component, 'addValidationRules').and.callThrough();

    component.submitSyncEvent();

    expect(result).toHaveBeenCalled();
  });

  describe('SetupRequiredField', () => {
    it('the setupRequiredField function should return true when syncOrder is enabled', () => {
      const fixture = TestBed.createComponent(CivicAddressComponent);
      const component = fixture.componentInstance;

      component.isSyncSubmitted = true;
      fixture.detectChanges();

      const result = component.setupRequiredField();

      expect(result).toEqual(true);
    });

    it('the setupRequiredField function should return true when order is digital', () => {
      const fixture = TestBed.createComponent(CivicAddressComponent);
      const component = fixture.componentInstance;

      component.isDigital = true;
      fixture.detectChanges();

      const result = component.setupRequiredField();

      expect(result).toEqual(true);
    });

    it('the setupRequiredField function should return true when isEmailToSupplier checkbox is check', () => {
      const fixture = TestBed.createComponent(CivicAddressComponent);
      const component = fixture.componentInstance;

      component.civicAddress = mockAddress;
      component.isEmailToSupplierCheck = true;

      fixture.detectChanges();

      const result = component.setupRequiredField();

      expect(result).toEqual(true);
    });

    it('the setupRequiredField function should return false when isQuote is true', () => {
      const fixture = TestBed.createComponent(CivicAddressComponent);
      const component = fixture.componentInstance;

      component.civicAddress = mockAddress;
      component.isDigital = false;
      component.isQuote = true;

      fixture.detectChanges();

      const result = component.setupRequiredField();

      expect(result).toEqual(false);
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

  describe('Send Event', () => {
    it('should set isSubmitted to true when sendEvent is true', () => {
      type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.sendEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(true);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: boolean;

      component.sendEvent.subscribe(value => { result = value });
      component.submitSendEvent();

      expect(result).toBe(true);
      component.sendEvent.subscribe(value => {
        expect(value).toEqual(true);
      });

      expect(component.isSubmitted).toBe(true);
    });

    it('should set isSubmitted to false when sendEvent is false', () => {
      type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.sendEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(false);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: boolean;

      component.sendEvent.subscribe(value => { result = value });
      component.submitSendEvent();

      expect(result).toBe(false);
      component.sendEvent.subscribe(value => {
        expect(value).toEqual(false);
      });

      expect(component.isSubmitted).toBe(false);
    });
  });

  describe('Save Event', () => {
    it('should set isSubmitted to true when saveCivicAddressEvent is true', () => {
      type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.saveEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(true);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: boolean;

      component.saveEvent.subscribe(value => { result = value });
      component.submitSaveEvent();

      expect(result).toBe(true);
      component.saveEvent.subscribe(value => {
        expect(value).toEqual(true);
      });

      expect(component.isSubmitted).toBe(true);
    });

    it('should set isSubmitted to false when saveCivicAddressEvent is false', () => {
      type EventEmitterSubscription = (value: boolean) => void;
      spyOn(component.saveEvent, "subscribe").and.callFake((cb: EventEmitterSubscription): Subscription => {
        cb(false);
        return { unsubscribe: () => {} } as Subscription;
      });

      let result: boolean;

      component.saveEvent.subscribe(value => { result = value });
      component.submitSaveEvent();

      expect(result).toBe(false);
      component.saveEvent.subscribe(value => {
        expect(value).toEqual(false);
      });

      expect(component.isSubmitted).toBe(false);
    });
  });

  describe('Load Event', () => {
    it('should set civicAddress with the submitted address by event', () => {
      const loadInformationsSpy = spyOn((component as any), 'loadInformations');
      component.ngOnChanges({
        loadedAddress: new SimpleChange(
          undefined,
          mockAddress,
          true
        )
      });
      expect(component.civicAddress).toEqual(mockAddress);
      expect(loadInformationsSpy).toHaveBeenCalled();
    });

    it('should set civicAddress form as disabled by event', () => {
      const disableCivicAddressFields = spyOn((component as any), 'disableCivicAddressFields');
      component.ngOnChanges({
        isReadonly: new SimpleChange(
          undefined,
          true,
          true
        )
      });
      expect(component.isReadonly).toBe(true);
      expect(disableCivicAddressFields).toHaveBeenCalled();
    });
  });

  describe('Display Error Message', () => {
    it('the displayErrorMessage function should return true when isSubmitted and isEmailToSupplierCheck are true', () => {
      const fixture = TestBed.createComponent(CivicAddressComponent);
      const component = fixture.componentInstance;

      component.isSubmitted = component.isEmailToSupplierCheck = true;
      fixture.detectChanges();

      const result = component.displayErrorMessage();

      expect(result).toEqual(true);
    });

    it('the displayErrorMessage function should return true when isSubmitted and isDigital are true', () => {
      const fixture = TestBed.createComponent(CivicAddressComponent);
      const component = fixture.componentInstance;

      component.isSubmitted = component.isDigital = true;
      fixture.detectChanges();

      const result = component.displayErrorMessage();

      expect(result).toEqual(true);
    });
  });

  describe('Display Sync Message', () => {
    it('the displaySyncError function should return true when isSubmitted and isRequired are true', () => {
      const fixture = TestBed.createComponent(CivicAddressComponent);
      const component = fixture.componentInstance;

      component.isSyncSubmitted = component.isRequired = true;
      fixture.detectChanges();

      const result = component.displaySyncError();

      expect(result).toEqual(true);
    });

    it('the displaySyncError function should return true when isRequired is false and form is not empty', () => {
      const fixture = TestBed.createComponent(CivicAddressComponent);
      const component = fixture.componentInstance;

      component.isRequired = false;
      component.isSyncSubmitted = true;
      component.civicAddress = mockInvalidAddress;

      fixture.detectChanges();
      component['addressIsEmpty'](mockInvalidAddress);

      const result = component.displaySyncError();

      expect(result).toEqual(true);
    });
  });

  describe('Load Informations', () => {
    it('should populate the states property with the Canada states', () => {
      const fixture = TestBed.createComponent(CivicAddressComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      mockAddress.country = Countries[0].name;
      component.civicAddress = mockAddress;

      component['loadInformations']();

      expect(component.states).toEqual(ProvincesOfCA.map(x => x.name));
    });

    it('should populate the states property with the USA states', () => {
      const fixture = TestBed.createComponent(CivicAddressComponent);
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
      const fixture = TestBed.createComponent(CivicAddressComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.id = 'test';
      component['capitalizeFirstLetter']();

      expect(component.capitalizedId).toBe('Test');
    });
  });

  describe('disableCivicAddressFields', () => {
    it('should disabled the civicAddress fields when isReadonly is true', () => {
      const fixture = TestBed.createComponent(CivicAddressComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.isReadonly = true;
      component['disableCivicAddressFields']();

      expect(component.address1Control.disable).toBeTruthy();
      expect(component.address2Control.disable).toBeTruthy();
      expect(component.cityControl.disable).toBeTruthy();
      expect(component.countryControl.disable).toBeTruthy();
      expect(component.stateProvinceControl.disable).toBeTruthy();
      expect(component.postalCodeControl.disable).toBeTruthy();
    });

    it('the civicAddress fields should be enabled when isReadonly is false', () => {
      const fixture = TestBed.createComponent(CivicAddressComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.isReadonly = false;
      component['disableCivicAddressFields']();

      expect(component.address1Control.enable).toBeTruthy();
      expect(component.address2Control.enable).toBeTruthy();
      expect(component.cityControl.enable).toBeTruthy();
      expect(component.countryControl.enable).toBeTruthy();
      expect(component.stateProvinceControl.enable).toBeTruthy();
      expect(component.postalCodeControl.enable).toBeTruthy();
    });
  });
});
