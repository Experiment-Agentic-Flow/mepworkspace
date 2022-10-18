import { NO_ERRORS_SCHEMA } from '@angular/core';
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
        { provide: CustomerService, useClass: MockCustomerService}
      ],
      schemas: [NO_ERRORS_SCHEMA]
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
    const emitSpy = spyOn(component.sidebarOpenEvent, 'emit');
    component.closeSidebar();

    expect(emitSpy).toHaveBeenCalled();
  });

  it('should set elligibleCustomerRoleContacts to true for contractor customer', () => {
    const custRoleSpy = spyOn(component.customerService, 'getCustomerRoleFromString').and.returnValue(CustomerRole.contractor);
    component.ngOnInit();

    expect(component.isElligibleCustomerRoleContacts).toBe(true);
  });

  it('should set elligibleCustomerRoleContacts and elligibleCustomerRoleAlerts to true for manuf customer', () => {
    const custRoleSpy = spyOn(component.customerService, 'getCustomerRoleFromString').and.returnValue(CustomerRole.manufacturer);
    component.ngOnInit();

    expect(component.isElligibleCustomerRoleContacts).toBe(true);
    expect(component.isElligibleCustomerRoleAlerts).toBe(true);
  });
});
