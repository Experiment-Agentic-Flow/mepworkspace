import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MepCustomerComponent } from './mep-customer.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { MepLicenseApi } from '../publicapi/mep-license-api.service';
import { of, BehaviorSubject, EMPTY } from 'rxjs';
import { Customer } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { CommonModule } from '@angular/common';
import { UtilsCommonModule } from '@hcworkspace/utils-common';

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
      selectedCustomer$: EMPTY,
      sameCustomerSelection() {},
      newCustomerSelection() {}
    };

    TestBed.configureTestingModule({
      declarations: [MepCustomerComponent],
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule,
        CommonModule,
        NgSelectModule,
        FormsModule,
        UtilsCommonModule
      ],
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

  it('should sort companies by accountName', () => {
    const customer0 = newCustomer('0');
    customer0.accountName = 'bTest';
    const customer1 = newCustomer('1');
    customer1.accountName = 'aTest';
    const customer2 = newCustomer('2');
    customer2.accountName = 'cTest';
    const customerArray = new Array<Customer>(customer0, customer1, customer2);
    const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
    mepLicenseApi.allCustomer$ = of(customerArray);

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.customers[0].accountName).toEqual('aTest');
    expect(component.customers[1].accountName).toEqual('bTest');
    expect(component.customers[2].accountName).toEqual('cTest');
  });

  it('should trigger mousedownEvent onSelectClicked and localName is ng-select', () => {
    const dispatchEventFunction = event => {};
    const event = { target: { localName: 'ng-select', firstElementChild: { dispatchEvent: dispatchEventFunction } } };
    const eventSpy = spyOn(event.target.firstElementChild, 'dispatchEvent');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.onSelectClicked(event);

    expect(eventSpy).toHaveBeenCalled();
  });

  it('should NOT trigger mousedownEvent onSelectClicked and localName is NOT ng-select', () => {
    const dispatchEventFunction = event => {};
    const event = { target: { localName: 'test', firstElementChild: { dispatchEvent: dispatchEventFunction } } };
    const eventSpy = spyOn(event.target.firstElementChild, 'dispatchEvent');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.onSelectClicked(event);

    expect(eventSpy).not.toHaveBeenCalled();
  });

  it('should call sameCustomerSelection when the same customer was selected', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
    const customer = <any>{ accountId: '1234' };
    mepLicenseApi.selectedCustomer$ = of(customer);
    const sameCustomerSelectionSpy = spyOn(mepLicenseApi, 'sameCustomerSelection');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.onValueChanged(customer);
    component.onCompanySelectionFormSubmit(<any>{});

    expect(sameCustomerSelectionSpy).toHaveBeenCalled();
  });

  it('should call newCustomerSelection when the customer selected is different from the current one', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
    const currentCustomer = <any>{ accountId: '1234' };
    mepLicenseApi.selectedCustomer$ = of(currentCustomer);
    const newCustomerSelectionSpy = spyOn(mepLicenseApi, 'newCustomerSelection');
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const selectedCustomer = <any>{ accountId: '4321' };
    component.onValueChanged(selectedCustomer);
    component.onCompanySelectionFormSubmit(<any>{});

    expect(newCustomerSelectionSpy).toHaveBeenCalledWith(selectedCustomer);
  });

  it('should call newCustomerSelection and start busy indicator when there is no current selected customer', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
    mepLicenseApi.selectedCustomer$ = of(null);
    const newCustomerSelectionSpy = spyOn(mepLicenseApi, 'newCustomerSelection');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const selectedCustomer = <any>{ accountId: '4321' };
    component.onValueChanged(selectedCustomer);
    component.onCompanySelectionFormSubmit(<any>{});

    expect(newCustomerSelectionSpy).toHaveBeenCalledWith(selectedCustomer);
    expect(component.showBusy).toEqual(true);
  });

  it('should stop subscriptions after the component is destroyed', () => {
    const mepLicenseApiMock = TestBed.inject(MepLicenseApi) as MepLicenseApi;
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
