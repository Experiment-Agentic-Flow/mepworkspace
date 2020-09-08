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
  const customer: Customer = <any>{};
  let newCustomer = (accountId: string) => ({
    accountId: accountId,
    accountName: "test",
    expiration: undefined,
    licenseState: 0,
    sku: undefined,
    uuid: undefined
  } as Customer);

  beforeEach(async(() => {
    const mepLicenseApiStub: MepLicenseApi = <any>{
      allCustomer$: of([customer]),
      selectCustomer(id: string) {},
      customerCount$: EMPTY,
      requestTrial() {}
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

  beforeEach(() => {
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

  describe('requestTrial', () => {
    it('should request trial license when new user or no customer mapped', () => {
      fixture = TestBed.createComponent(MepCustomerComponent);
      component = fixture.componentInstance;
      const mepLicenseApiMock = TestBed.get(MepLicenseApi) as MepLicenseApi;
      spyOn(mepLicenseApiMock, 'requestTrial');
      mepLicenseApiMock.customerCount$ = of(0);

      fixture.detectChanges();

      expect(mepLicenseApiMock.requestTrial).toHaveBeenCalled();
    });

    it('should not request trial license when customer is mapped to user', () => {
      fixture = TestBed.createComponent(MepCustomerComponent);
      component = fixture.componentInstance;
      const mepLicenseApiMock = TestBed.get(MepLicenseApi) as MepLicenseApi;
      spyOn(mepLicenseApiMock, 'requestTrial');
      mepLicenseApiMock.customerCount$ = of(1);

      fixture.detectChanges();

      expect(mepLicenseApiMock.requestTrial).not.toHaveBeenCalled();
      expect(component.customers).toEqual([customer]);
    });

    it('should not request trial license when customerCount is falsy', () => {
      fixture = TestBed.createComponent(MepCustomerComponent);
      component = fixture.componentInstance;
      const mepLicenseApiMock = TestBed.get(MepLicenseApi) as MepLicenseApi;
      spyOn(mepLicenseApiMock, 'requestTrial');
      mepLicenseApiMock.customerCount$ = null;

      fixture.detectChanges();

      expect(mepLicenseApiMock.requestTrial).not.toHaveBeenCalled();
      expect(component.customers).toEqual([customer]);
    });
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

    expect(component.customers[0].accountId).toEqual('1')
  });

});
