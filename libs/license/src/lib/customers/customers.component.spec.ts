import { LicenseAcquisitionService } from './../services/license-aquistion.service';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomersComponent } from './customers.component';
import { of } from 'rxjs';
import { LicenseFacade, CustomerFacade } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { ToastService } from '@hcworkspace/utils-common';
import { EntitlementFacade } from '../+state/entitlement.facade';
import { Store } from '@ngrx/store';

class MockLicenseStub {
  hcSKU = jasmine.createSpy('honeycombsku');
}

// DEPRECATED IN FAVOR OF MEP-CUSTOMER
xdescribe('CustomersComponent', () => {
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
        {provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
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
      imports: [DevextremeTestDoublesModule]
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
