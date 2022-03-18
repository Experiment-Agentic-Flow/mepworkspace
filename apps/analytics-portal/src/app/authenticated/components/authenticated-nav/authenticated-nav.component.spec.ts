import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BsModalService } from 'ngx-bootstrap/modal';
import { of } from 'rxjs';
import { CustomerService } from 'src/app/services/customer.service';
import { StateService } from 'src/app/services/state.service';
import { MockFactory } from 'src/testing/mock-factory';
import { MockCustomerService } from 'src/testing/mocks/mock-customer.service';
import { MockStateService } from 'src/testing/mocks/mock-state.service';

import { AuthenticatedNavComponent } from './authenticated-nav.component';

describe('AuthenticatedNavComponent', () => {
  let component: AuthenticatedNavComponent;
  let fixture: ComponentFixture<AuthenticatedNavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AuthenticatedNavComponent],
      providers: [
        BsModalService,
        {provide: StateService, useClass: MockStateService},
        { provide: CustomerService, useClass: MockCustomerService}
      ]
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AuthenticatedNavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
