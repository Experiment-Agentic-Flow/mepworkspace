import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MepCustomerComponent } from './mep-customer.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { CustomerFacade } from '@hcworkspace/persist';

describe('MepCustomerComponent', () => {
  let component: MepCustomerComponent;
  let fixture: ComponentFixture<MepCustomerComponent>;

  const customerFacade: CustomerFacade = <any> {
    selectCustomer(id: string ){}
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MepCustomerComponent ],
      imports: [DevextremeTestDoublesModule],
      providers: [
        { provide: CustomerFacade, useFactory: () => customerFacade }
      ]

    })
    .compileComponents();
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
    spyOn(customerFacade, 'selectCustomer');
    component.onValueChanged({'value':'abc'});
    fixture.detectChanges();
    expect(customerFacade.selectCustomer).toHaveBeenCalled();
  })
});
