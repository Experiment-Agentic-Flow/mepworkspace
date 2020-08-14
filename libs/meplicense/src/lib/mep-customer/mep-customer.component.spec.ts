import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MepCustomerComponent } from './mep-customer.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { MepLicenseApi } from './../publicapi/MepLicenseApi';
import { of, BehaviorSubject, EMPTY } from 'rxjs';
import { Customer } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { CommonModule } from '@angular/common';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { By } from '@angular/platform-browser';

describe('MepCustomerComponent', () => {
  let component: MepCustomerComponent;
  let fixture: ComponentFixture<MepCustomerComponent>;

  const newCustomer = (accountId: string) =>
    ({
      accountId: accountId,
      accountName: undefined,
      expiration: undefined,
      licenseState: 0,
      sku: undefined,
      uuid: undefined
    } as Customer);

  beforeEach(async(() => {
    const mepLicenseApiStub: MepLicenseApi = <any>{
      allCustomer$: of([<any>{}]),
      selectCustomer(id: string) {},
      customerCount$: EMPTY,
      requestTrial() {},
      selectedCustomer$: EMPTY,
      sameCustomerSelection() {},
      newCustomerSelection() {}
    };

    TestBed.configureTestingModule({
      declarations: [MepCustomerComponent],
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule, CommonModule, NgSelectModule, FormsModule, UtilsCommonModule],
      providers: [
        { provide: MepLicenseApi, useFactory: () => mepLicenseApiStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    }).compileComponents();
  }));

  it('should create', () => {
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should call sameCustomerSelection when the same customer was selected', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.get(MepLicenseApi);
    const customer = <any>{ accountId: '1234' };
    mepLicenseApi.selectedCustomer$ = of(customer);
    const sameCustomerSelectionSpy = spyOn(mepLicenseApi, 'sameCustomerSelection');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.onValueChanged({ value: customer });

    expect(sameCustomerSelectionSpy).toHaveBeenCalled();
  });

  it('should report that a customer was selected', () => {
    const mepLicenseApiMock = TestBed.get(MepLicenseApi) as MepLicenseApi;
    spyOn(mepLicenseApiMock, 'selectCustomer');
    component.onValueChanged({ accountId: '1', accountName: 'test' });
    component.onCompanySelectionFormSubmit(null);
    fixture.detectChanges();
    expect(mepLicenseApiMock.selectCustomer).toHaveBeenCalled();
  });

  it('should sort companies by accountName', () => {
    let customer0 = newCustomer('0');
    customer0.accountName = 'bTest';
    let customer1 = newCustomer('1');
    customer1.accountName = 'aTest';
    let customer2 = newCustomer('2');
    customer2.accountName = 'cTest';
    let customerArray = new Array<Customer>(customer0, customer1, customer2);
    component.customers = customerArray;
    fixture.detectChanges();
    component.ngOnInit();
    expect(component.customers[0].accountName).toEqual('aTest');
    expect(component.customers[1].accountName).toEqual('bTest');
    expect(component.customers[2].accountName).toEqual('cTest');
  });

  it('should trigger mousedownEvent onSelectClicked and localName is ng-select', () => {
    let dispatchEventFunction = (event) => {};
    let event = {target: {localName: "ng-select", firstElementChild: {dispatchEvent: dispatchEventFunction}}}
    let eventSpy = spyOn(event.target.firstElementChild, "dispatchEvent");

    component.onSelectClicked(event);

    expect(eventSpy).toHaveBeenCalled();
  });

  it('should NOT trigger mousedownEvent onSelectClicked and localName is NOT ng-select', () => {
    let dispatchEventFunction = (event) => {};
    let event = {target: {localName: "test", firstElementChild: {dispatchEvent: dispatchEventFunction}}}
    let eventSpy = spyOn(event.target.firstElementChild, "dispatchEvent");

    component.onSelectClicked(event);

    expect(eventSpy).not.toHaveBeenCalled();
  });


  it('should call newCustomerSelection when the customer selected is different from the current one', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.get(MepLicenseApi);
    const currentCustomer = <any>{ accountId: '1234' };
    mepLicenseApi.selectedCustomer$ = of(currentCustomer);
    const newCustomerSelectionSpy = spyOn(mepLicenseApi, 'newCustomerSelection');
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const selectedCustomer = <any>{ accountId: '4321' };
    component.onValueChanged({ value: selectedCustomer });

    expect(newCustomerSelectionSpy).toHaveBeenCalledWith(selectedCustomer);
  });

  it('should call newCustomerSelection when there is no current selected customer', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.get(MepLicenseApi);
    mepLicenseApi.selectedCustomer$ = of(null);
    const newCustomerSelectionSpy = spyOn(mepLicenseApi, 'newCustomerSelection');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const selectedCustomer = <any>{ accountId: '4321' };
    component.onValueChanged({ value: selectedCustomer });

    expect(newCustomerSelectionSpy).toHaveBeenCalledWith(selectedCustomer);
  });

  it('should stop subscriptions after the component is destroyed', () => {
    const mepLicenseApiMock = TestBed.get(MepLicenseApi) as MepLicenseApi;
    const customersSource = new BehaviorSubject([]);
    mepLicenseApiMock.allCustomer$ = customersSource.asObservable();

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    customersSource.next([newCustomer('1')]);
    fixture.destroy();
    customersSource.next([newCustomer('2')]);

    expect(component.customers[0].accountId).toEqual('1');
  });

});
