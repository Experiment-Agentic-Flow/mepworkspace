import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BsModalService, ModalModule } from 'ngx-bootstrap/modal';
import { ProfileComponent } from '../../../../../src/app/home/components/profile/profile.component';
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
import { MockModalService } from 'apps/analytics-portal/src/testing/mocks/mock-modal.service';

describe('AuthenticatedHeaderComponent', () => {
  let component: AuthenticatedHeaderComponent;
  let fixture: ComponentFixture<AuthenticatedHeaderComponent>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      declarations: [AuthenticatedHeaderComponent],
      imports: [ModalModule.forRoot(),  HttpClientModule, RouterModule.forRoot([])],
      providers: [
        BsModalService,
        { provide: IdentityService, useClass: MockIdentityService },
        { provide: UserService, useClass: MockUserService },
        { provide: StateService, useClass: MockStateService },
        { provide: ModalService, useClass: MockModalService}
      ]
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AuthenticatedHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call identityService.logout when calling logout()', () => {
    const mockIdentityService = TestBed.inject(IdentityService);
    const spy = spyOn(mockIdentityService, 'logout');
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
    const mockStateService = TestBed.inject(StateService);
    mockStateService.setEffectiveRole(CustomerRole.internal);
    component.openModalProfile();
    expect(component.bsModalRef).toBeDefined();
    expect(component.bsModalRef.content).toBeDefined();
    expect(component.bsModalRef.content).toEqual(jasmine.any(ProfileComponent));
    component.bsModalRef.content.closeEvent.emit();
  });
});
