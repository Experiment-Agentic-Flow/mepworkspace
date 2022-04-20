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
import { AbstractControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { StateService } from '../../../../../src/app/services/state.service';
import { UserService } from '../../../../../src/app/services/user.service';
import { MockFactory } from '../../../../../src/testing/mock-factory';
import { MockStateService } from '../../../../../src/testing/mocks/mock-state.service';
import { MockUserService } from '../../../../../src/testing/mocks/mock-user.service';
import { ProfileComponent } from './profile.component';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { CustomerRole } from '../../../models/customer-role';
import { ErrorComponent } from '../../../shared/error/error.component';
import { ChooseCompanyViewModel } from '../../../reports/models/choose-company-view-model';
import {TypeaheadModule} from 'ngx-bootstrap/typeahead';import { ReportsComponent } from '../../../reports/reports.component';
import { ReportsService } from '../../../services/reports.service';
import { MockReportsService } from '../../../../testing/mocks/mock-reports.service';
import { CustomerService } from '../../../services/customer.service';
import { MockCustomerService } from '../../../../testing/mocks/mock-customer.service';
import { ErrorService } from '../../../services/error.service';
import { MockErrorService } from '../../../../testing/mocks/mock-error.service';
import { CustomerViewModel } from '../../../models/customer-view-model';
import { userInfo } from 'os';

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
        { provide: StateService, useValue: mockStateService },
        { provide: ReportsService, useClass: MockReportsService}
      ],
      imports: [FormsModule, ReactiveFormsModule, HttpClientModule, TypeaheadModule.forRoot(),
        RouterModule.forRoot([
        {path: 'error', component: ErrorComponent},
        {path: 'dummy', component: ReportsComponent}
      ])]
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
    mockStateService.setEffectiveParentCustomerId('999');
    mockStateService.setEffectiveChildCustomerId('888');
    component.ngOnInit();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the user on init', async () => {
    expect(component.user).toEqual(mockUser);
  });

  it('should set the jobTitle FormControl on init', async () => {
    expect(component.form.value.jobTitle).toEqual(mockUser.jobTitle);
  });

  it('should set the phoneNumber FormControl on init', async () => {
    expect(component.form.value.phoneNumber).toEqual(mockUser.phoneNumber);
  });

  it('should return true when calling isUserExternal for an external user', () => {
    component.user = MockFactory.getMockUserManufacturer();
    expect(component.isUserExternal).toEqual(true);
  });

  it('should return false when calling isUserExternal for an internal user', () => {
    expect(component.isUserExternal).toEqual(false);
  });

  it('should call initInternalUser when calling initCustomerForm with an internal user', () => {
    const spy = spyOn(component, 'initInternalUser');

    component.initCustomerForm(new ChooseCompanyViewModel(), mockUser, [], []);
    expect(spy).toHaveBeenCalled();
  });

  it('should disable role and parent control when calling initCustomerForm with an external user', () => {
    component.user = MockFactory.getMockUserManufacturer();
    component.initCustomerForm(new ChooseCompanyViewModel(), component.user, [], []);

    expect(component.disableParentControl).toEqual(true);
    expect(component.disableRoleControl).toEqual(true);
  });

  it('should set contractorList when calling initInternalUser', () => {
    const contractorList = [MockFactory.getMockCustomerContractor()];
    component.childCustomers = contractorList;
    component.initInternalUser(contractorList, [], [], []);
    expect(component.contractorList).toEqual(contractorList);
  });

  it('should set distributorList when calling initInternalUser', () => {
    const distributorList = [MockFactory.getMockCustomerDistributor()];
    component.initInternalUser([], distributorList, [], []);
    expect(component.distributorList).toEqual(distributorList);
  });

  it('should set manufacturerList when calling initInternalUser', () => {
    const manufacturerList = [MockFactory.getMockCustomerManufacturer()];
    component.initInternalUser([], [], manufacturerList, []);
    expect(component.manufacturerList).toEqual(manufacturerList);
  });

  it('should set reports when calling initInternalUser', () => {
    const reports = MockFactory.getMockAllReports();
    component.initInternalUser([], [], [], reports);
    expect(component.reports).toEqual(reports);
  });

  it('should sort the list properly when calling sortCustomerList', () => {
    const customerStartsWithA = new CustomerViewModel();
    customerStartsWithA.name = 'Aaron Adams';

    const customerStartsWithB = new CustomerViewModel();
    customerStartsWithB.name = 'Barry Bonds';

    let array: CustomerViewModel[] = [customerStartsWithB, customerStartsWithA];

    component.sortCustomerList(array);

    expect(array[0].name).toEqual(customerStartsWithA.name);
    expect(array[1].name).toEqual(customerStartsWithB.name);

    array = [customerStartsWithA, customerStartsWithB];

    component.sortCustomerList(array);

    expect(array[0].name).toEqual(customerStartsWithA.name);
    expect(array[1].name).toEqual(customerStartsWithB.name);
  });

  it('should call handleRoleChange when calling clearParent', () => {
    const spy = spyOn(component, 'handleRoleChange');
    component.clearParent();
    expect(spy).toHaveBeenCalled();
  });

  it('should set parentCustomers when calling handleRoleChange', () => {
    component.contractorList = [MockFactory.getMockCustomerContractor()];
    component.distributorList = [MockFactory.getMockCustomerDistributor()];
    component.manufacturerList = [MockFactory.getMockCustomerManufacturer()];
    component.internalList = [MockFactory.getMockCustomerManufacturer()];

    component.customerForm.value.roleFriendlyName = CustomerRole.contractor;
    component.handleRoleChange();
    expect(component.parentCustomers[0].id).toEqual(component.contractorList[0].id);

    component.customerForm.value.roleFriendlyName = CustomerRole.distributor;
    component.handleRoleChange();
    expect(component.parentCustomers[0].id).toEqual(component.distributorList[0].id);

    component.customerForm.value.roleFriendlyName = CustomerRole.manufacturer;
    component.handleRoleChange();
    expect(component.parentCustomers[0].id).toEqual(component.manufacturerList[0].id);

    component.customerForm.value.roleFriendlyName = CustomerRole.internal;
    component.handleRoleChange();
    expect(component.parentCustomers[0].id).toEqual(component.internalList[0].id);
  });

  it('should set parentCustomer to empty when calling handleRoleChange with more than one entry in parentCustomers', () => {
    component.contractorList = [MockFactory.getMockCustomerContractor(), MockFactory.getMockCustomerContractor()];

    component.customerForm.value.roleFriendlyName = CustomerRole.contractor;
    component.handleRoleChange();
    expect(component.parentCustomer).toEqual(new CustomerViewModel());
  });

  it('should set parentCustomer to the first parent customer when calling handleRoleChange with just one entry in parentCustomers', () => {
    component.contractorList = [MockFactory.getMockCustomerContractor()];

    component.customerForm.value.roleFriendlyName = CustomerRole.contractor;
    component.handleRoleChange();
    expect(component.parentCustomer).toEqual(MockFactory.getMockCustomerContractor());
  });

  it('should set childCustomers to empty when calling handleParentChange', () => {
    component.handleParentChange(MockFactory.getMockCustomerContractor());
    expect(component.childCustomers).toEqual([]);
  });

  it('should emit a closeEvent when calling close', () => {
    spyOn(component.closeEvent, 'emit');
    const closeButton = compiled.querySelector('.close');
    closeButton.click();
    expect(component.closeEvent.emit).toHaveBeenCalled();
  });

  it('should call userService.putUserViewModel when calling profileSave', () => {
    spyOn(component.userService, 'updateUserInformation').and.returnValue(of());
    component.profileSave();
    expect(component.userService.updateUserInformation).toHaveBeenCalled();
  });

  it('should update user.jobTitle to match the FormControl when calling profileSave', () => {
    const value = 'mockJobTitle';
    component.form.patchValue({ jobTitle: value });
    component.profileSave();
    expect(component.user.jobTitle).toEqual(value);
  });

  it('should update user.phoneNumber to match the FormControl when calling profileSave', () => {
    const value = 'mockPhoneNumber';
    component.form.patchValue({ phoneNumber: value });
    component.profileSave();
    expect(component.user.phoneNumber).toEqual(value);
  });

  it('should update stateService when calling customerSave with an internal role', () => {
    component.customerForm.patchValue({roleFriendlyName: CustomerRole.internal});
    component.customerSave();
    expect(mockStateService.effectiveRole).toEqual(CustomerRole.internal);
    expect(mockStateService.effectiveParentCustomerId).toEqual(mockStateService.currentUser.customerId.toString());
    expect(mockStateService.effectiveChildCustomerId).toEqual(mockStateService.currentUser.customerId.toString());
  });

  it('should update stateService when calling customerSave with an external role', () =>{
    component.customerForm.patchValue({
      roleFriendlyName: CustomerRole.manufacturer,
      parentCustomerId: '999',
      childCustomerId: '888'
    });
    expect(mockStateService.effectiveRole).toEqual(CustomerRole.manufacturer);
    expect(mockStateService.effectiveParentCustomerId).toEqual('999');
    expect(mockStateService.effectiveChildCustomerId).toEqual('888');
  });

  it('should call stateService.isDirty when calling isDirty', () => {
    const spy = spyOn(component.stateService, 'isDirty');
    component.isDirty();
    expect(spy).toHaveBeenCalled();
  });

  it('should set childCustomers when calling setChildCustomers', () => {
    const child1 = MockFactory.getMockCustomerManufacturer();
    const child2 = { ...child1 };
    child2.id = 123456;

    component.setChildCustomers([child1, child2]);
    expect(component.childCustomers.length).toEqual(2);
    expect(component.childCustomers[0].id).toEqual(child1.id);
    expect(component.childCustomers[1].id).toEqual(child2.id);
  });

  it('should return true from customerForm.valid after init', () => {
    const customer = MockFactory.getMockUserContractor();
    const viewModel = {
      roleFriendlyName: CustomerRole.manufacturer,
      parentCustomerId: customer.customerId,
      childCustomerId: customer.customerId
    } as ChooseCompanyViewModel;

    component.initCustomerForm(viewModel, customer, [], []);
    expect(component.customerForm.valid).toEqual(true);
  });

  it('should return true from customerForm.valid after init', () => {
    const customer = MockFactory.getMockUserContractor();
    const viewModel = {
      roleFriendlyName: CustomerRole.manufacturer,
      parentCustomerId: customer.customerId,
      childCustomerId: customer.customerId
    } as ChooseCompanyViewModel;

    component.initCustomerForm(viewModel, customer, [], []);
    expect(component.customerForm.valid).toEqual(true);
  });

  it('should navigate to an error page if there is an issue loading customers', () => {
    const customer = MockFactory.getMockUserInternal();
    const viewModel = {
      roleFriendlyName: CustomerRole.manufacturer,
      parentCustomerId: customer.customerId,
      childCustomerId: customer.customerId
    } as ChooseCompanyViewModel;
    const customerSpy = spyOn(component.customerService, 'getAllCustomersByRole').and.returnValue(
      throwError({status: 404})
    );
    const reportSpy = spyOn(component.reportsService, 'getAllReports').and.returnValue(
      throwError({status: 404})
    );

    const spy = spyOn(component.errorService, 'navigateToErrorPage');
    component.initCustomerForm(viewModel, customer, [], []);
    expect(spy).toHaveBeenCalled();
  });

  it('should return false from customerIsValid when parentCustomer.id === null', () => {
    component.parentCustomer.id = null;
    expect(component.customerIsValid()).toEqual(false);
  });

  it('should call stateService.isDirty when calling customerIsDirty', () => {
    const spy = spyOn(component.stateService, 'isDirty');
    component.customerIsDirty();
    expect(spy).toHaveBeenCalled();
  });

  it('should call stateService.isDirty when calling isDirty', () => {
    const spy = spyOn(component.stateService, 'isDirty');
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

  it('should return the first customer for a given id in getCustomerForId if that customer has the given id', () => {
    const customer1 = new CustomerViewModel();
    customer1.id = 8888;
    const customer2 = new CustomerViewModel();
    customer2.id = 9999;
    const customerArray = [customer1, customer2];

    expect(component.getCustomerForId(8888, customerArray)).toEqual(customer1);
  });

  it('should set parent and child customer ids as passed if the user is internal and an external role is selected', () => {
    component.user = MockFactory.getMockUserInternal();
    component.changeCustomer(CustomerRole.manufacturer, 123, 456);

    expect(component.stateService.effectiveParentCustomerId).toEqual('123');
    expect(component.stateService.effectiveChildCustomerId).toEqual('456');
  });

  it('should set parent and child customer ids as passed if the user is internal and an external role is selected', () => {
    component.user = MockFactory.getMockUserInternal();
    component.changeCustomer(CustomerRole.manufacturer, 123, 456);

    expect(component.stateService.effectiveParentCustomerId).toEqual('123');
    expect(component.stateService.effectiveChildCustomerId).toEqual('456');
  });

  it('should set only the child customer id as passed if the user is external', () => {
    component.user = MockFactory.getMockUserManufacturer();
    //because of mock, need to set this explicitly
    component.stateService.setEffectiveParentCustomerId(component.user.customerId.toString());

    component.changeCustomer(CustomerRole.manufacturer, 123, 456);

    expect(component.stateService.effectiveParentCustomerId).toEqual(component.user.customerId.toString());
    expect(component.stateService.effectiveChildCustomerId).toEqual('456');
  });
});
