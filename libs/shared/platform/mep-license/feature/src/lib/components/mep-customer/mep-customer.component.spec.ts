import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { EMPTY, of } from 'rxjs';
import { MepCustomerComponent } from './mep-customer.component';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MockDirective } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { DebugElement, provideZoneChangeDetection } from '@angular/core';

describe('MepCustomerComponent', () => {
  let component: MepCustomerComponent;
  let fixture: ComponentFixture<MepCustomerComponent>;
  let debugElement: DebugElement;
  const newCustomer = (id: string) =>
    ({
      accountId: id,
      accountName: undefined,
      ebsAccountNumber: '',
      sku: `sku-product-${id}`,
    }) as Customer;

  const licenseFacade = {
    sameCustomerSelection() {},
    newCustomerSelection() {},
  };
  const customerFacadeStub = {
    allCustomer$: of(<any>[{}]),
    customer$: EMPTY,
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
          },
        }),
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        NgSelectModule,
        BrowserAnimationsModule,
        SharedLegacyUtilsCommonModule,
      ],
      providers: [
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        provideZoneChangeDetection(),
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
    customerFacade.customer$ = of(customer);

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
    customerFacade.customer$ = of(customer);

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.selectedCustomer).toEqual(customer1);
  });

  it('should trigger mousedownEvent onSelectClicked and localName is ng-select', () => {
    const dispatchEventFunction = (event) => {};
    const event = { target: { localName: 'ng-select', firstElementChild: { dispatchEvent: dispatchEventFunction } } };
    const eventSpy = jest.spyOn(event.target.firstElementChild, 'dispatchEvent');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.onSelectClicked(event);

    expect(eventSpy).toHaveBeenCalled();
  });

  it('should NOT trigger mousedownEvent onSelectClicked and localName is NOT ng-select', () => {
    const dispatchEventFunction = (event) => {};
    const event = { target: { localName: 'test', firstElementChild: { dispatchEvent: dispatchEventFunction } } };
    const eventSpy = jest.spyOn(event.target.firstElementChild, 'dispatchEvent');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.onSelectClicked(event);

    expect(eventSpy).not.toHaveBeenCalled();
  });

  it('should call sameCustomerSelection when the same customer was selected and license is not null', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const customer = <Customer>{ accountId: '1234', sku: 'sku_1' };
    customerFacade.customer$ = of(customer);
    const licenseFacade = TestBed.inject(LicenseFacade);
    const sameCustomerSelectionSpy = jest.spyOn(licenseFacade, 'sameCustomerSelection');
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
    const customer = <Customer>{ accountId: '1234', sku: 'sku_1' };
    customerFacade.customer$ = of(customer);
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.license$ = of(null);

    const newCustomerSelectionSpy = jest.spyOn(licenseFacade, 'newCustomerSelection');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.onValueChanged(customer);
    component.onCompanySelectionFormSubmit(<any>{});

    expect(newCustomerSelectionSpy).toHaveBeenCalled();
  });

  [
    { currentcustomer: { accountId: '1234', sku: 'sku_1' }, newCustomer: { accountId: '1234', sku: 'sku_2' } },
    { currentcustomer: { accountId: '1234', sku: 'sku_1' }, newCustomer: { accountId: '4321', sku: 'sku_1' } },
    { currentcustomer: null, newCustomer: { accountId: '1234', sku: 'sku_2' } },
  ].forEach((testCase) => {
    it('should call newCustomerSelection and start busy indicator when the customer selected is different from the current one', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      const currentCustomer = <Customer>testCase.currentcustomer;
      customerFacade.customer$ = of(currentCustomer);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const newCustomerSelectionSpy = jest.spyOn(licenseFacade, 'newCustomerSelection');
      fixture = TestBed.createComponent(MepCustomerComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const selectedCustomer = <Customer>testCase.newCustomer;
      component.onValueChanged(selectedCustomer);
      component.onCompanySelectionFormSubmit(<any>{});

      expect(newCustomerSelectionSpy).toHaveBeenCalledWith(selectedCustomer);
      expect(component.showBusy).toEqual(true);
    });
  });

  it('should display the correct content in ng-option', async () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.allCustomer$ = of([
      {
        accountId: '1',
        accountName: 'Customer A',
        productName: 'Product X',
        sku: 'SKU12345',
        expiration: new Date().toISOString(),
        uuid: 'uuid-1',
      },
      {
        accountId: '2',
        accountName: 'Customer B',
        productName: 'Product Y',
        sku: 'SKU67890',
        expiration: new Date().toISOString(),
        uuid: 'uuid-2',
      },
    ]);

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    debugElement = fixture.debugElement;
    fixture.detectChanges();

    const ngSelectButton = debugElement.query(By.css('.ng-select'));
    ngSelectButton.nativeElement.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const options = debugElement.queryAll(By.css('.ng-option'));
    expect(options.length).toBe(2);
    expect(options[0].nativeElement.textContent.trim()).toBe('Customer A | Product X');
    expect(options[1].nativeElement.textContent.trim()).toBe('Customer B | Product Y');
  });

  it('should display the SKU content in ng-option if productName is not fill', async () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.allCustomer$ = of([
      {
        accountId: '1',
        accountName: 'Customer A',
        productName: 'Product X',
        sku: 'SKU12345',
        expiration: new Date().toISOString(),
        uuid: 'uuid-1',
      },
      {
        accountId: '2',
        accountName: 'Customer B',
        productName: 'Product Y',
        sku: 'SKU67890',
        expiration: new Date().toISOString(),
        uuid: 'uuid-2',
      },
      {
        accountId: '3',
        accountName: 'Customer C',
        productName: '',
        sku: 'SKU10111',
        expiration: new Date().toISOString(),
        uuid: 'uuid-3',
      },
    ]);

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    debugElement = fixture.debugElement;
    fixture.detectChanges();

    const ngSelectButton = debugElement.query(By.css('.ng-select'));
    ngSelectButton.nativeElement.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const options = debugElement.queryAll(By.css('.ng-option'));
    expect(options.length).toBe(3);
    expect(options[0].nativeElement.textContent.trim()).toBe('Customer A | Product X');
    expect(options[1].nativeElement.textContent.trim()).toBe('Customer B | Product Y');
    expect(options[2].nativeElement.textContent.trim()).toBe('Customer C | SKU10111');
  });

  it('should display the correct SKU for the selected customer', () => {
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    debugElement = fixture.debugElement;
    component.customers$ = of([
      {
        accountId: '1',
        accountName: 'Customer A',
        productName: 'Product X',
        sku: 'SKU12345',
        expiration: new Date().toISOString(),
        uuid: 'uuid-1',
      },
      {
        accountId: '2',
        accountName: 'Customer B',
        productName: 'Product Y',
        sku: 'SKU67890',
        expiration: new Date().toISOString(),
        uuid: 'uuid-2',
      },
    ]);

    component.selectedCustomer = {
      accountId: '1',
      accountName: 'Customer A',
      productName: 'Product X',
      sku: 'SKU12345',
      expiration: new Date().toISOString(),
      uuid: 'uuid-1',
    };
    fixture.detectChanges();

    const skuElement = debugElement.query(By.css('#customerSku'));
    expect(skuElement.nativeElement.textContent.trim()).toBe('SKU12345');
  });

  it('should display the correct title', () => {
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    debugElement = fixture.debugElement;
    component.customers$ = of([
      {
        accountId: '1',
        accountName: 'Customer A',
        productName: 'Product X',
        sku: 'SKU12345',
        expiration: new Date().toISOString(),
        uuid: 'uuid-1',
      },
      {
        accountId: '2',
        accountName: 'Customer B',
        productName: 'Product Y',
        sku: 'SKU67890',
        expiration: new Date().toISOString(),
        uuid: 'uuid-2',
      },
    ]);
    const translocoService = TestBed.inject(TranslocoService);
    jest
      .spyOn(translocoService, 'translate')
      .mockImplementation(() => 'chooseYourCompany')
      .mockReturnValue('Choose Your Company');
    fixture.detectChanges();

    const titleElement = debugElement.query(By.css('#company-title'));
    expect((titleElement.nativeElement as HTMLElement).textContent).toBe('Choose Your Company');
  });

  it('should call onCompanySelectionFormSubmit on form submit', () => {
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    debugElement = fixture.debugElement;
    component.customers$ = of([
      {
        accountId: '1',
        accountName: 'Customer A',
        productName: 'Product X',
        sku: 'SKU12345',
        expiration: new Date().toISOString(),
        uuid: 'uuid-1',
      },
      {
        accountId: '2',
        accountName: 'Customer B',
        productName: 'Product Y',
        sku: 'SKU67890',
        expiration: new Date().toISOString(),
        uuid: 'uuid-2',
      },
    ]);
    jest.spyOn(component, 'onCompanySelectionFormSubmit');
    fixture.detectChanges();

    const formElement = debugElement.query(By.css('#company-form'));
    formElement.triggerEventHandler('submit', null);

    expect(component.onCompanySelectionFormSubmit).toHaveBeenCalled();
  });

  it('should stop subscriptions after the component is destroyed', () => {
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const unsubscribeSpy = jest.spyOn(component.unsubscribe$, 'next');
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
