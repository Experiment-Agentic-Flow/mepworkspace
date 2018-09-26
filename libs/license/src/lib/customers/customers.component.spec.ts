import { RestLicenseService } from '@hcworkspace/license';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomersComponent } from './customers.component';
import { DevExtremeModule } from 'devextreme-angular';
import { Router } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { customerReducer, CustomerState } from '../+state/customer.reducer';

class RouterStub {
  navigate(params) {  }
}

class MockLicenseStub {
  hcSKU = jasmine.createSpy('honeycombsku');
}

describe('CustomersComponent', () => {
  let component: CustomersComponent;
  let fixture: ComponentFixture<CustomersComponent>;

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
        {provide: Router, useClass: RouterStub },
        {provide: RestLicenseService, useClass: MockLicenseStub}
    ],
      imports: [
        StoreModule.forRoot({}),
        StoreModule.forFeature('customer', customerReducer, {
          initialState: customerInitialState
        }),
        DevExtremeModule],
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
