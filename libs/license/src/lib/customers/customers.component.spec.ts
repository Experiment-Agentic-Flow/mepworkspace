import { LicenseAcquisitionService } from './../services/license-aquistion.service';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomersComponent } from './customers.component';
import { of } from 'rxjs';
import { LicenseFacade, RestLicenseService, CustomerFacade } from '@hcworkspace/persist';
import { ToastService } from '@hcworkspace/toast';
import { EntitlementFacade } from '../+state/entitlement.facade';
import { DevExtremeModule } from 'devextreme-angular';

class RouterStub {
  navigate(params) {  }
}

class MockLicenseStub {
  hcSKU = jasmine.createSpy('honeycombsku');
}

describe('CustomersComponent', () => {
  let component: CustomersComponent;
  let fixture: ComponentFixture<CustomersComponent>;

  const licenseFacadeMock: LicenseFacade = <any>{
    get loaded$() { return of() },
    get allLicense$() { return of() }
  };

  const licenseAcquisitionMock: LicenseAcquisitionService = <any> {
    acquireLicense() {}
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CustomersComponent ],
      providers: [ 
        {provide: LicenseAcquisitionService, useFactory: () => licenseAcquisitionMock},
        {provide: LicenseFacade, useFactory: () => licenseFacadeMock},
        {provide: ToastService, useFactory: () => ({})},
        {provide: EntitlementFacade, useFactory: () => ({
          loaded$: of(),
          allEntitlement$: of(),
          selectedEntitlement$: of()
        })},
        {provide: CustomerFacade, useFactory: () => ({
          loadAll() {},
          loaded$: of(),
          customerCount$: of(),
          selectedCustomer$: of()
        })},
      ],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
