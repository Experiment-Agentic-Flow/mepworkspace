/*
 * Copyright © 2021, Trimble Inc.
 * All rights reserved.
 *
 * The entire contents of this file is protected by U.S. and
 * International Copyright Laws. Unauthorized reproduction,
 * reverse-engineering, and distribution of all or any portion of
 * the code contained in this file is strictly prohibited and may
 * result in severe civil and criminal penalties and will be
 * prosecuted to the maximum extent possible under the law.
 *
 * CONFIDENTIALITY
 *
 * This source code and all resulting intermediate files, as well as the
 * application design, are confidential and proprietary trade secrets of
 * Trimble Inc.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { StateService } from '../../services/state.service';
import { UserService } from '../../services/user.service';
import { MockFactory } from '../../../testing/mock-factory';
import { MockStateService } from '../../../testing/mocks/mock-state.service';
import { MockUserService } from '../../../testing/mocks/mock-user.service';
import { ProfileComponent } from './profile.component';
import { HttpClientModule } from '@angular/common/http';
import { CustomerRole } from '../../models/customer-role';
import { ErrorComponent } from '../error/error.component';
import { TypeaheadModule } from 'ngx-bootstrap/typeahead';
import { TabbedReportsComponent } from '../../reports/tabbed-reports.component';
import { ReportsService } from '../../services/reports.service';
import { MockReportsService } from '../../../testing/mocks/mock-reports.service';
import { CustomerService } from '../../services/customer.service';
import { MockCustomerService } from '../../../testing/mocks/mock-customer.service';
import { ErrorService } from '../../services/error.service';
import { MockErrorService } from '../../../testing/mocks/mock-error.service';
import { RouterTestingModule } from '@angular/router/testing';
import { MockModalService } from '../../../testing/mocks/mock-modal.service';
import { ModalService } from '../../services/modal.service';

describe('ProfileComponent', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;
  let compiled;

  const mockUser = MockFactory.getMockUserInternal();
  const mockStateService = new MockStateService();

  beforeEach(async () => {
    TestBed.configureTestingModule({
      declarations: [ProfileComponent],
      providers: [
        { provide: CustomerService, useClass: MockCustomerService },
        { provide: ErrorService, useClass: MockErrorService },
        { provide: UserService, useClass: MockUserService },
        { provide: ModalService, useClass: MockModalService },
        { provide: StateService, useValue: mockStateService },
        { provide: ReportsService, useClass: MockReportsService },
        provideZoneChangeDetection(),
      ],
      imports: [
        FormsModule,
        ReactiveFormsModule,
        HttpClientModule,
        TypeaheadModule.forRoot(),
        RouterTestingModule.withRoutes([
          { path: 'error', component: ErrorComponent },
          { path: 'dummy', component: TabbedReportsComponent },
        ]),
      ],
    });

    await TestBed.compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;
    compiled = fixture.debugElement.nativeElement;
    fixture.detectChanges();

    mockStateService.setCurrentUser({ ...mockUser });
    mockStateService.setEffectiveRole(CustomerRole.manufacturer);
    mockStateService.setEffectiveParentCustomer({
      name: 'test',
      id: 999,
      role: CustomerRole.manufacturer,
    });
    mockStateService.setEffectiveChildCustomer({
      name: 'testchild',
      id: 888,
      role: CustomerRole.manufacturer,
    });
    component.ngOnInit();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the user on init', async () => {
    expect(component.user).toEqual(mockUser);
  });

  it('should set the jobTitle FormControl on init', async () => {
    expect(component.profileForm.value.jobTitle).toEqual(mockUser.jobTitle);
  });

  it('should set the phoneNumber FormControl on init', async () => {
    expect(component.profileForm.value.phoneNumber).toEqual(mockUser.phoneNumber);
  });

  it('should return true when calling isUserExternal for an external user', () => {
    component.user = MockFactory.getMockUserManufacturer();
    expect(component.isUserExternal).toEqual(true);
  });

  it('should return false when calling isUserExternal for an internal user', () => {
    expect(component.isUserExternal).toEqual(false);
  });

  it('should emit a closeEvent when calling close', () => {
    jest.spyOn(component.closeEvent, 'emit').mockImplementation(() => {});
    const closeButton = compiled.querySelector('.close');
    closeButton.click();
    expect(component.closeEvent.emit).toHaveBeenCalled();
  });

  it('should call userService.putUserViewModel when calling profileSave', () => {
    const spy = jest.spyOn(component.stateService, 'isDirty').mockReturnValue(true);
    jest.spyOn(component.userService, 'updateUserInformation').mockReturnValue(of());
    component.profileSave();
    expect(component.userService.updateUserInformation).toHaveBeenCalled();
  });

  it('should update user.jobTitle to match the FormControl when calling profileSave', () => {
    const spy = jest.spyOn(component.stateService, 'isDirty').mockReturnValue(true);
    const value = 'mockJobTitle';
    component.profileForm.patchValue({ jobTitle: value });
    component.profileSave();
    expect(component.user.jobTitle).toEqual(value);
  });

  it('should update user.phoneNumber to match the FormControl when calling profileSave', () => {
    const spy = jest.spyOn(component.stateService, 'isDirty').mockReturnValue(true);
    const value = 'mockPhoneNumber';
    component.profileForm.patchValue({ phoneNumber: value });
    component.profileSave();
    expect(component.user.phoneNumber).toEqual(value);
  });

  it('should call stateService.isDirty when calling isDirty', () => {
    const spy = jest.spyOn(component.stateService, 'isDirty');
    component.isDirty();
    expect(spy).toHaveBeenCalled();
  });

  it('should call stateService.isDirty when calling isDirty', () => {
    const spy = jest.spyOn(component.stateService, 'isDirty');
    component.isDirty();
    expect(spy).toHaveBeenCalled();
  });

  it('should return true from isUserExternal() if user is null', () => {
    component.user = null;
    expect(component.isUserExternal).toBe(true);
  });

  it('returns true from isLoading if any of the loading values are true', () => {
    component.isLoadingChild = true;
    component.isLoadingParent = false;
    component.isLoadingRole = false;

    expect(component.isLoading).toEqual(true);

    component.isLoadingChild = false;
    component.isLoadingParent = true;
    component.isLoadingRole = false;

    expect(component.isLoading).toEqual(true);

    component.isLoadingChild = false;
    component.isLoadingParent = false;
    component.isLoadingRole = true;

    expect(component.isLoading).toEqual(true);

    component.isLoadingChild = false;
    component.isLoadingParent = false;
    component.isLoadingRole = false;

    expect(component.isLoading).toEqual(false);
  });

  it('should set isSelectingCustomer to true when showChooseCompany is called', () => {
    component.showChooseCompany();
    expect(component.isSelectingCustomer).toEqual(true);
  });

  it('should refresh the page if hideChooseCompany is called the customer has been changed and the profile modal is skipped', () => {
    component.skipProfile = true;
    const spy = jest.spyOn(component, 'close');
    component.hideChooseCompany(true);
    expect(spy).toHaveBeenCalled();
  });

  it('should leave the modal open if the customer has been changed and the profile modal is not skipped', () => {
    component.skipProfile = false;
    const spy = jest.spyOn(component, 'close');
    component.hideChooseCompany(true);
    expect(spy).not.toHaveBeenCalled();
  });
});
