import { MockService } from 'ng-mocks';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';

import { MepCustomerComponent } from './mep-customer.component';
import { Customer, LicenseType } from '@hcworkspace/shared/mep-license-v3/model';

describe('MepCustomerComponent', () => {
  let component: MepCustomerComponent;
  let fixture: ComponentFixture<MepCustomerComponent>;

  const customerFacadeStub = MockService(CustomerFacade, {
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MepCustomerComponent],
      providers: [
        { provide: CustomerFacade, useFactory: () => customerFacadeStub }
      ],
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MepCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCustomerSelected()', () => {
    it('should call selectCustomer method in facade if the customer is selected', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.selectCustomer = jasmine.createSpy('selectCustomer');

      const fixture = TestBed.createComponent(MepCustomerComponent);
      const component = fixture.componentInstance;
      const customer: Customer = {
        id: '',
        name: '',
        ebsAccountNumber: '',
        licenseType: LicenseType.EmsNamed
      };

      fixture.detectChanges();

      component.onCustomerSelected(customer);

      expect(customerFacade.selectCustomer).toHaveBeenCalledTimes(1);
    });
  });
});

