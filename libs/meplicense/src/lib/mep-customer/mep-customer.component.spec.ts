import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MepCustomerComponent } from './mep-customer.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { MepLicenseApi } from './../publicapi/MepLicenseApi';
import { of, EMPTY } from 'rxjs';
import { Customer } from '@hcworkspace/data-models/estimate-models';
import { MepFeatureApi } from '@hcworkspace/mepfeature';

describe('MepCustomerComponent', () => {
  let component: MepCustomerComponent;
  let fixture: ComponentFixture<MepCustomerComponent>;

  const customer: Customer = <any>{};
  const appApi: MepLicenseApi = <any>{
    get allCustomer$() {
      return of([customer]);
    },
    selectCustomer(id: string) {},
    get customerCount$() {
      return of(0);
    },
    requestTrial() {},
    featureFlagsLoaded$: EMPTY
  };

  const mepFeatureAPI: MepFeatureApi = <any>{
    fetchFeatureFlags() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [MepCustomerComponent],
      imports: [DevextremeTestDoublesModule],
      providers: [
        { provide: MepLicenseApi, useFactory: () => appApi },
        { provide: MepFeatureApi, useFactory: () => mepFeatureAPI }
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

  it('should fetchFeatureFlags that are not region based on ctor when flags were not loaded yet', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.get(MepLicenseApi);
    mepLicenseApi.featureFlagsLoaded$ = of(false);

    const featureApiSpy = spyOn(TestBed.get(MepFeatureApi), 'fetchFeatureFlags');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(featureApiSpy).toHaveBeenCalledTimes(1);
  });

  it('should NOT fetchFeatureFlags that are not region based on ctor when flags are loaded', () => {
    const mepLicenseApi: MepLicenseApi = TestBed.get(MepLicenseApi);
    mepLicenseApi.featureFlagsLoaded$ = of(true);

    const featureApiSpy = spyOn(TestBed.get(MepFeatureApi), 'fetchFeatureFlags');

    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(featureApiSpy).not.toHaveBeenCalled();
  });

  it('should emit on save', () => {
    spyOn(appApi, 'selectCustomer');
    component.onValueChanged({ value: 'abc' });
    fixture.detectChanges();
    expect(appApi.selectCustomer).toHaveBeenCalled();
  });
});
