import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ComponentFixture, waitForAsync, TestBed } from '@angular/core/testing';
import { OrderDeliveryDetailsComponent } from './order-delivery-details.component';

describe('OrderDeliveryDetails', () => {
  let component: OrderDeliveryDetailsComponent;
  let fixture: ComponentFixture<OrderDeliveryDetailsComponent>

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [OrderDeliveryDetailsComponent],
      imports: [
        FormsModule,
        ReactiveFormsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(OrderDeliveryDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  [
    {
      country: null,
      addressLine1: null,
      addressLine2: null,
      city: null,
      state: null,
      postalCode: null
    },
    {
      country: 'cpuntry-test',
      addressLine1: null,
      addressLine2: null,
      city: null,
      state: null,
      postalCode: null
    },
    {
      country: null,
      addressLine1: 'addressLine1-test',
      addressLine2: null,
      city: null,
      state: null,
      postalCode: null
    },
    {
      country: null,
      addressLine1: null,
      addressLine2: 'addressLine2-test',
      city: null,
      state: null,
      postalCode: null
    },
    {
      country: null,
      addressLine1: null,
      addressLine2: null,
      city: 'city-test',
      state: null,
      postalCode: null
    },
    {
      country: null,
      addressLine1: null,
      addressLine2: null,
      city: null,
      state: 'state-test',
      postalCode: null
    },
    {
      country: null,
      addressLine1: null,
      addressLine2: null,
      city: null,
      state: null,
      postalCode: 'postalCode-test'
    },
    {
      country: 'country-test',
      addressLine1: 'addressLine1-test',
      addressLine2: 'addressLine2-test',
      city: 'city-test',
      state: 'state-test',
      postalCode: 'postalCode-test'
    }
  ].forEach((data) =>
    it('orderDeliveryForm should be populated with correct data', () => {
      component.countryControl.setValue(data.country);
      component.addressLine1Control.setValue(data.addressLine1);
      component.addressLine2Control.setValue(data.addressLine2);
      component.cityControl.setValue(data.city);
      component.stateControl.setValue(data.state);
      component.postalCodeControl.setValue(data.postalCode);

      expect(component.orderDelivaryForm?.get('country').value).toEqual(data.country);
      expect(component.orderDelivaryForm?.get('addressLine1').value).toEqual(data.addressLine1);
      expect(component.orderDelivaryForm?.get('addressLine2').value).toEqual(data.addressLine2);
      expect(component.orderDelivaryForm?.get('city').value).toEqual(data.city);
      expect(component.orderDelivaryForm?.get('state').value).toEqual(data.state);
      expect(component.orderDelivaryForm?.get('postalCode').value).toEqual(data.postalCode);
    })
  );
});
