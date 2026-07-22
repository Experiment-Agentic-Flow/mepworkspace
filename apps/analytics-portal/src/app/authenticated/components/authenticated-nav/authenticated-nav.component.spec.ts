import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomerRole } from 'apps/analytics-portal/src/app/models/customer-role';
import { CustomerService } from '../../../../../src/app/services/customer.service';
import { StateService } from '../../../../../src/app/services/state.service';
import { MockCustomerService } from '../../../../../src/testing/mocks/mock-customer.service';
import { MockStateService } from '../../../../../src/testing/mocks/mock-state.service';

import { AuthenticatedNavComponent } from './authenticated-nav.component';

describe('AuthenticatedNavComponent', () => {
  let component: AuthenticatedNavComponent;
  let fixture: ComponentFixture<AuthenticatedNavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AuthenticatedNavComponent],
      providers: [
        { provide: StateService, useClass: MockStateService },
        { provide: CustomerService, useClass: MockCustomerService },
        provideZoneChangeDetection(),
      ],
      schemas: [NO_ERRORS_SCHEMA],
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

  it('should emit a false sidebarOpenEvent when closeSidebar is called', () => {
    const emitSpy = jest.spyOn(component.sidebarOpenEvent, 'emit');
    component.closeSidebar();

    expect(emitSpy).toHaveBeenCalled();
  });
});
