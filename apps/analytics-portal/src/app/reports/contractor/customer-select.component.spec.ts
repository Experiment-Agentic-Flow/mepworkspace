import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomerSelectComponent } from './customer-select.component';
import { IdentityService } from '../../services/identity.service';
import { MockIdentityService } from 'apps/analytics-portal/src/testing/mocks/mock-identity-service';
import { MockStateService } from 'apps/analytics-portal/src/testing/mocks/mock-state.service';
import { StateService } from '../../services/state.service';

describe( 'CustomerSelectComponent', () => {
  let component: CustomerSelectComponent;
  let fixture: ComponentFixture<CustomerSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerSelectComponent ],
      providers: [
        { provide: IdentityService, useClass: MockIdentityService },
        { provide: StateService, useValue: MockStateService }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomerSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
