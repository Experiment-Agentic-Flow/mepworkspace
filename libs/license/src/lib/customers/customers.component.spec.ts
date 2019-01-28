import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomersComponent } from './customers.component';
import { DevExtremeModule } from 'devextreme-angular';
import { Router } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { LicenseFacade, CustomerState, RestLicenseService, customerReducer, CustomerFacade } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { ToastService } from '@hcworkspace/toast';
import { EntitlementFacade } from '../+state/entitlement.facade';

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

  const customerInitialState: CustomerState = {
    list: [],
    loaded: false,
    deletedUserIndex: -1,
    selectedId: null
  };
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CustomersComponent ],
      providers: [ 
        {provide: RestLicenseService, useClass: MockLicenseStub},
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
