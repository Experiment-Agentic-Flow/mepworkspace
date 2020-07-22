import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MepCustomerComponent } from './mep-customer.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { MepLicenseApi } from './../publicapi/MepLicenseApi';
import { of, BehaviorSubject, EMPTY } from 'rxjs';
import { Customer } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('MepCustomerComponent', () => {
  let component: MepCustomerComponent;
  let fixture: ComponentFixture<MepCustomerComponent>;
  const customer: Customer = <any>{};
  let newCustomer = (accountId: string) => ({
    accountId: accountId,
    accountName: undefined,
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
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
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
    component.onValueChanged({ value: 'abc' });
    expect(mepLicenseApiMock.selectCustomer).toHaveBeenCalled();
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
