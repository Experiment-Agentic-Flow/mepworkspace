import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MepCustomerComponent } from './mep-customer.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { MepLicenseApi } from './../publicapi/MepLicenseApi';
import { of } from 'rxjs';
import { Customer } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('MepCustomerComponent', () => {
  let component: MepCustomerComponent;
  let fixture: ComponentFixture<MepCustomerComponent>;

  const customer: Customer = <any>{};
  const mepLicenseApi: MepLicenseApi = <any>{
    get allCustomer$() {
      return of([customer]);
    },
    selectCustomer(id: string) {},
    get customerCount$() {
      return of(0);
    },
    requestTrial() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [MepCustomerComponent],
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      providers: [
        { provide: MepLicenseApi, useFactory: () => mepLicenseApi },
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

  it('should emit on save', () => {
    spyOn(mepLicenseApi, 'selectCustomer');
    component.onValueChanged({ value: 'abc' });
    fixture.detectChanges();
    expect(mepLicenseApi.selectCustomer).toHaveBeenCalled();
  });
});

describe('MepCustomerComponent different case', () => {
  let component: MepCustomerComponent;
  let fixture: ComponentFixture<MepCustomerComponent>;

  const customer: Customer = <any>{};
  const mepLicenseApi: MepLicenseApi = <any>{
    get allCustomer$() {
      return of([customer]);
    },
    selectCustomer(id: string) {},
    get customerCount$() {
      return of(1);
    },
    requestTrial() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [MepCustomerComponent],
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      providers: [
        { provide: MepLicenseApi, useFactory: () => mepLicenseApi },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create component for more than one customer', () => {
    expect(component).toBeTruthy();
  });

});