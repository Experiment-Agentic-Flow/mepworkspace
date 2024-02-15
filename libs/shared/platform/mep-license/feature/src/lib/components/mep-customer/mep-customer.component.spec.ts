import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@ngneat/transloco';

import { FormsModule } from '@angular/forms';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { EMPTY, of } from 'rxjs';
import { MepCustomerComponent } from './mep-customer.component';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MockDirective } from 'ng-mocks';

describe('MepCustomerComponent', () => {
  let component: MepCustomerComponent;
  let fixture: ComponentFixture<MepCustomerComponent>;
  const newCustomer = (id: string) =>
    ({
      accountId: id,
      accountName: undefined,
      ebsAccountNumber: '',
      sku: `sku-product-${id}`,
    } as Customer);

  const licenseFacade = {
    sameCustomerSelection() {},
    newCustomerSelection() {},
  };
  const customerFacadeStub = {
    allCustomer$: of(<any>[{}]),
    selectedCustomer$: EMPTY,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MepCustomerComponent, MockDirective(SpinnerDirective)],
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        CommonModule,
        NgSelectModule,
        FormsModule,
        SharedLegacyUtilsCommonModule,
      ],
      providers: [
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should sort companies by name', () => {
    const customer0 = newCustomer('0');
    customer0.accountName = 'bTest';
    const customer1 = newCustomer('1');
    customer1.accountName = 'aTest';
    const customer2 = newCustomer('2');
    customer2.accountName = 'cTest';
    const customerArray = new Array<Customer>(customer0, customer1, customer2);
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.allCustomer$ = of(customerArray);
    const customer = <any>{ accountId: '0' };
    customerFacade.selectedCustomer$ = of(customer);

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.customers[0].accountName).toEqual('aTest');
    expect(component.customers[1].accountName).toEqual('bTest');
    expect(component.customers[2].accountName).toEqual('cTest');
  });

  it('should sort companies by name and select the first one', () => {
    const customer0 = newCustomer('0');
    customer0.accountName = 'bTest';
    const customer1 = newCustomer('1');
    customer1.accountName = 'aTest';
    const customerArray = new Array<Customer>(customer0, customer1);
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.allCustomer$ = of(customerArray);
    const customer = <Customer>{ accountId: '0' };
    customerFacade.selectedCustomer$ = of(customer);

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.selectedCustomer).toEqual(customer1);
  });

  it('should trigger mousedownEvent onSelectClicked and localName is ng-select', () => {
    const dispatchEventFunction = (event) => {};
    const event = { target: { localName: 'ng-select', firstElementChild: { dispatchEvent: dispatchEventFunction } } };
    const eventSpy = spyOn(event.target.firstElementChild, 'dispatchEvent');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.onSelectClicked(event);

    expect(eventSpy).toHaveBeenCalled();
  });

  it('should NOT trigger mousedownEvent onSelectClicked and localName is NOT ng-select', () => {
    const dispatchEventFunction = (event) => {};
    const event = { target: { localName: 'test', firstElementChild: { dispatchEvent: dispatchEventFunction } } };
    const eventSpy = spyOn(event.target.firstElementChild, 'dispatchEvent');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.onSelectClicked(event);

    expect(eventSpy).not.toHaveBeenCalled();
  });

  it('should call sameCustomerSelection when the same customer was selected and license is not null', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const customer = <Customer>{ accountId: '1234' };
    customerFacade.selectedCustomer$ = of(customer);
    const licenseFacade = TestBed.inject(LicenseFacade);
    const sameCustomerSelectionSpy = spyOn(licenseFacade, 'sameCustomerSelection');
    licenseFacade.license$ = of(<any>{ id: 'license-id' });

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.onValueChanged(customer);
    component.onCompanySelectionFormSubmit(<any>{});

    expect(sameCustomerSelectionSpy).toHaveBeenCalled();
  });

  it('should call newCustomerSelection when the same customer was selected and license is null', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const customer = <Customer>{ accountId: '1234' };
    customerFacade.selectedCustomer$ = of(customer);
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.license$ = of(null);

    const newCustomerSelectionSpy = spyOn(licenseFacade, 'newCustomerSelection');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.onValueChanged(customer);
    component.onCompanySelectionFormSubmit(<any>{});

    expect(newCustomerSelectionSpy).toHaveBeenCalled();
  });

  it('should call newCustomerSelection when the customer selected is different from the current one', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const currentCustomer = <Customer>{ accountId: '1234' };
    customerFacade.selectedCustomer$ = of(currentCustomer);
    const licenseFacade = TestBed.inject(LicenseFacade);
    const newCustomerSelectionSpy = spyOn(licenseFacade, 'newCustomerSelection');
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const selectedCustomer = <Customer>{ accountId: '4321' };
    component.onValueChanged(selectedCustomer);
    component.onCompanySelectionFormSubmit(<any>{});

    expect(newCustomerSelectionSpy).toHaveBeenCalledWith(selectedCustomer);
  });

  it('should call newCustomerSelection and start busy indicator when there is no current selected customer', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.selectedCustomer$ = of(null);
    const licenseFacade = TestBed.inject(LicenseFacade);
    const newCustomerSelectionSpy = spyOn(licenseFacade, 'newCustomerSelection');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const selectedCustomer = <Customer>{ accountId: '4321' };
    component.onValueChanged(selectedCustomer);
    component.onCompanySelectionFormSubmit(<any>{});

    expect(newCustomerSelectionSpy).toHaveBeenCalledWith(selectedCustomer);
    expect(component.showBusy).toEqual(true);
  });

  it('should stop subscriptions after the component is destroyed', () => {
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const unsubscribeSpy = spyOn(component.unsubscribe$, 'next');
    fixture.destroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should not select the first customer initially if it is already set', () => {
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    component.selectedCustomer = <Customer>{};
    fixture.detectChanges();

    expect(component.selectedCustomer).toEqual(<any>{});
  });
});
