import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { BsModalService, ModalModule } from 'ngx-bootstrap/modal';
import { ProfileComponent } from '../../../shared/profile/profile.component';
import { IdentityService } from '../../../../../src/app/services/identity.service';
import { StateService } from '../../../../../src/app/services/state.service';
import { UserService } from '../../../../../src/app/services/user.service';
import { MockIdentityService } from '../../../../../src/testing/mocks/mock-identity-service';
import { MockStateService } from '../../../../../src/testing/mocks/mock-state.service';
import { MockUserService } from '../../../../../src/testing/mocks/mock-user.service';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';

import { AuthenticatedHeaderComponent } from './authenticated-header.component';
import { CustomerRole } from '../../../models/customer-role';
import { ModalService } from '../../../services/modal.service';
import { MockModalService } from '../../../../testing/mocks/mock-modal.service';
import { MockFactory } from '../../../../testing/mock-factory';
import { CustomerService } from '../../../services/customer.service';
import { MockCustomerService } from '../../../../testing/mocks/mock-customer.service';
import { of } from 'rxjs';

describe('AuthenticatedHeaderComponent', () => {
  let component: AuthenticatedHeaderComponent;
  let fixture: ComponentFixture<AuthenticatedHeaderComponent>;

  const mockStateService = new MockStateService();
  beforeEach(async () => {
    TestBed.configureTestingModule({
      declarations: [AuthenticatedHeaderComponent],
      imports: [ModalModule.forRoot(), HttpClientModule, RouterModule.forRoot([])],
      providers: [
        BsModalService,
        { provide: IdentityService, useClass: MockIdentityService },
        { provide: UserService, useClass: MockUserService },
        { provide: StateService, useValue: mockStateService },
        { provide: ModalService, useClass: MockModalService },
        { provide: CustomerService, useClass: MockCustomerService },
        provideZoneChangeDetection(),
      ],
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AuthenticatedHeaderComponent);
    component = fixture.componentInstance;
    mockStateService.setEffectiveRole(CustomerRole.manufacturer);
    mockStateService.setEffectiveParentCustomer(MockFactory.getParentCompany());
    mockStateService.setEffectiveChildCustomer(MockFactory.getChildCompany());
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call identityService.logout when calling logout()', () => {
    const mockIdentityService = TestBed.inject(IdentityService);
    const spy = jest.spyOn(mockIdentityService, 'logout');
    component.logout();
    expect(spy).toHaveBeenCalled();
  });

  it('should toggle isSidebarOpen when calling toggleSidebar()', () => {
    component.isSidebarOpen = false;
    component.toggleSidebar();
    expect(component.isSidebarOpen).toBe(true);

    component.toggleSidebar();
    expect(component.isSidebarOpen).toBe(false);
  });

  it('should show a modal window when openModalProfile is called', () => {
    mockStateService.setEffectiveRole(CustomerRole.internal);
    component.openModalProfile(false);
    expect(component.bsModalRef).toBeDefined();
    expect(component.bsModalRef.content).toBeDefined();
    expect(component.bsModalRef.content).toEqual(expect.any(ProfileComponent));
    component.bsModalRef.content.closeEvent.emit();
  });

  it('should set the correct values in the profile if choose customer is selected', () => {
    component.openModalProfile(true);
    expect(component.bsModalRef.content.isSelectingCustomer).toEqual(true);
    expect(component.bsModalRef.content.skipProfile).toEqual(true);
  });

  it('should set hasChildren to true if the user is internal', () => {
    component.stateService.setCurrentUser(MockFactory.getMockUserInternal());
    component.checkHasChildren();
    expect(component.hasChildren).toBe(true);
  });

  it('should set hasChildren to true if there are children for the users company', () => {
    jest
      .spyOn(component.customerService, 'getAllChildrenForCustomer')
      .mockReturnValue(of([MockFactory.getMockCustomerManufacturer(), MockFactory.getMockCustomerContractor()]));
    component.checkHasChildren();
    expect(component.hasChildren).toBe(true);
  });
});
