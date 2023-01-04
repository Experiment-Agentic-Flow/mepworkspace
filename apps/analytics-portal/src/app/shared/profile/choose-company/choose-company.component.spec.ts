import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChooseCompanyComponent } from './choose-company.component';
import { MockStateService } from '../../../../../src/testing/mocks/mock-state.service';
import { MockErrorService } from '../../../../../src/testing/mocks/mock-error.service';
import { MockReportsService } from '../../../../../src/testing/mocks/mock-reports.service';
import { MockCustomerService } from '../../../../../src/testing/mocks/mock-customer.service';
import { CustomerService } from '../../../../../src/app/services/customer.service';
import { ErrorService } from '../../../../../src/app/services/error.service';
import { ReportsService } from '../../../../../src/app/services/reports.service';
import { StateService } from '../../../../../src/app/services/state.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TypeaheadModule } from 'ngx-bootstrap/typeahead';
import { MockFactory } from '../../../../../src/testing/mock-factory';
import { CustomerViewModel } from '../../../../../src/app/models/customer-view-model';
import { CustomerRole } from '../../../../../src/app/models/customer-role';
import { MockIdentityService } from '../../../../testing/mocks/mock-identity-service';
import { IdentityService } from '../../../services/identity.service';
import { throwError } from 'rxjs';

describe('ChooseCompanyComponent', () => {
  let component: ChooseCompanyComponent;
  let fixture: ComponentFixture<ChooseCompanyComponent>;

  const mockStateService = new MockStateService();
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ChooseCompanyComponent],
      providers: [
        { provide: CustomerService, useClass: MockCustomerService },
        { provide: ErrorService, useClass: MockErrorService },
        { provide: ReportsService, useClass: MockReportsService },
        { provide: StateService, useValue: mockStateService  },
        { provide: IdentityService, useClass: MockIdentityService}
      ],
      imports: [FormsModule, ReactiveFormsModule, TypeaheadModule.forRoot()]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChooseCompanyComponent);
    component = fixture.componentInstance;
    mockStateService.setCurrentUser(MockFactory.getMockUserManufacturer());
    mockStateService.setEffectiveRole(CustomerRole.manufacturer);
    mockStateService.setEffectiveParentCustomer({
      name: 'test',
      id: 999,
      role: CustomerRole.manufacturer
    });
    mockStateService.setEffectiveChildCustomer({
      name: 'testchild',
      id: 888,
      role: CustomerRole.manufacturer
    });
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call initFormInternal if the user is internal', () => {
    component.stateService.setCurrentUser(MockFactory.getMockUserInternal());
    const spy = spyOn(component, 'initFormInternal').and.callFake(()=>{});

    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should return true from isLoading when isLoadingChild is true', () => {
    component.isLoadingChild = true;
    component.isLoadingParent = false;
    component.isLoadingRole = false;
    expect(component.isLoading).toEqual(true);
  });

  it('should return true from isLoading when isLoadingParent is true', () => {
    component.isLoadingChild = false;
    component.isLoadingParent = true;
    component.isLoadingRole = false;
    expect(component.isLoading).toEqual(true);
  });

  it('should return true from isLoading when isLoadingRole is true', () => {
    component.isLoadingChild = false;
    component.isLoadingParent = false;
    component.isLoadingRole = true;
    expect(component.isLoading).toEqual(true);
  });

  it('should return false from isLoading when isLoadingChild, isLoadingParent and isLoadingRole are false', () => {
    component.isLoadingChild = false;
    component.isLoadingParent = false;
    component.isLoadingRole = false;
    expect(component.isLoading).toEqual(false);
  });

  it('should call initInternalUser when calling initCustomerForm with an internal user', () => {
    const spy = spyOn(component, 'initInternalUser');

    component.initFormInternal();
    expect(spy).toHaveBeenCalled();
  });

  it('should set contractorList when calling initInternalUser', () => {
    const contractorList = [MockFactory.getMockCustomerContractor()];
    component.childCustomers = contractorList;
    component.initInternalUser(contractorList, [], []);
    expect(component.contractorList).toEqual(contractorList);
  });

  it('should set distributorList when calling initInternalUser', () => {
    const distributorList = [MockFactory.getMockCustomerDistributor()];
    component.initInternalUser([], distributorList, []);
    expect(component.distributorList).toEqual(distributorList);
  });

  it('should navigate to the error page in initFormInternal if there is an issue retrieving customer lists', () =>{
    spyOn(component.customerService, 'getAllCustomersByRole').and.returnValue(throwError({status:500}));
    const spy = spyOn(component.errorService, 'navigateToErrorPage');

    component.initFormInternal();

    expect(spy).toHaveBeenCalled();
  });

  it('should set names with count in initExternalUser to names', () => {
    const childCustomer = MockFactory.getMockCustomerManufacturer();
    component.initExternalUser([childCustomer]);

    expect(component.childCustomers[0].nameWithCount).toEqual(childCustomer.name);
  });

  it('should navigate to the error page in initFormExternal if there is an issue retrieving customer lists', () =>{
    spyOn(component.customerService, 'getAllChildrenForCustomer').and.returnValue(throwError({status:500}));
    const spy = spyOn(component.errorService, 'navigateToErrorPage');

    component.initFormExternal();

    expect(spy).toHaveBeenCalled();
  });

  it('should set manufacturerList when calling initInternalUser', () => {
    const manufacturerList = [MockFactory.getMockCustomerManufacturer()];
    component.initInternalUser([], [], manufacturerList);
    expect(component.manufacturerList).toEqual(manufacturerList);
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

  it('should set childCustomers when calling setChildCustomers', () => {
    const child1 = MockFactory.getMockCustomerManufacturer();
    const child2 = { ...child1 };
    child2.id = 123456;

    component.setChildCustomers([child1, child2]);
    expect(component.childCustomers.length).toEqual(2);
    expect(component.childCustomers[0].id).toEqual(child1.id);
    expect(component.childCustomers[1].id).toEqual(child2.id);
  });

  it('should return false from isValid when parentCustomer.id === null', () => {
    component.parentCustomer.id = null;
    expect(component.isValid()).toEqual(false);
  });

  it('should emit a closeEvent when calling close()', () => {
    spyOn(component.closeEvent, 'emit');
    component.close(true);
    expect(component.closeEvent.emit).toHaveBeenCalled();
  });

  it('should emit a saveEvent when calling save()', () => {
    spyOn(component.saveEvent, 'emit');
    component.save();
    expect(component.saveEvent.emit).toHaveBeenCalled();
  });

  it('should return a count of 0 for an empty customerViewModel when getNameWithCount is called', () => {
    const ret = component.getNameWithCount(new CustomerViewModel());
    expect(ret).toEqual(' (0)');
  });

  it('should not call patchValue in setChildCustomers if there are no children', () => {
    const spy = spyOn(component.formGroup, 'patchValue');
    component.setChildCustomers([]);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should call updateValueAndValidity for keys in the form', () => {
    const spy = spyOn(component.formGroup.controls['roleFriendlyName'], 'updateValueAndValidity');
    component.updateValidState();
    expect(spy).toHaveBeenCalled();
  });

  it('should call handleRoleChange in clearParent', () => {
    const spy = spyOn(component, 'handleRoleChange');
    component.clearParent();
    expect(spy).toHaveBeenCalled();
  });

  it('should set parentCustomers when calling handleRoleChange', () => {
    component.contractorList = [MockFactory.getMockCustomerContractor()];
    component.distributorList = [MockFactory.getMockCustomerDistributor()];
    component.manufacturerList = [MockFactory.getMockCustomerManufacturer()];
    component.internalList = [MockFactory.getMockCustomerManufacturer()];

    component.formGroup.value.roleFriendlyName = CustomerRole.contractor;
    component.handleRoleChange();
    expect(component.parentCustomers[0].id).toEqual(component.contractorList[0].id);

    component.formGroup.value.roleFriendlyName = CustomerRole.distributor;
    component.handleRoleChange();
    expect(component.parentCustomers[0].id).toEqual(component.distributorList[0].id);

    component.formGroup.value.roleFriendlyName = CustomerRole.manufacturer;
    component.handleRoleChange();
    expect(component.parentCustomers[0].id).toEqual(component.manufacturerList[0].id);

    component.formGroup.value.roleFriendlyName = CustomerRole.internal;
    component.handleRoleChange();
    expect(component.parentCustomers[0].id).toEqual(component.internalList[0].id);
  });

  it('should set parentCustomer to empty when calling handleRoleChange with more than one entry in parentCustomers', () => {
    component.contractorList = [MockFactory.getMockCustomerContractor(), MockFactory.getMockCustomerContractor()];

    component.formGroup.value.roleFriendlyName = CustomerRole.contractor;
    component.handleRoleChange();
    expect(component.parentCustomer).toEqual(new CustomerViewModel());
  });

  it('should set parentCustomer to the first parent customer when calling handleRoleChange with just one entry in parentCustomers', () => {
    component.contractorList = [MockFactory.getMockCustomerContractor()];

    component.formGroup.value.roleFriendlyName = CustomerRole.contractor;
    component.handleRoleChange();
    expect(component.parentCustomer).toEqual(MockFactory.getMockCustomerContractor());
  });

  it('should set childCustomers to empty when calling handleParentChange', () => {
    component.handleParentChange(MockFactory.getMockCustomerContractor());
    expect(component.childCustomers).toEqual([]);
  });

  it('should return the first customer for a given id in getCustomerForId if that customer has the given id', () => {
    const customer1 = new CustomerViewModel();
    customer1.id = 8888;
    const customer2 = new CustomerViewModel();
    customer2.id = 9999;
    const customerArray = [customer1, customer2];

    expect(component.getCustomerForId(8888, customerArray)).toEqual(customer1);
  });

  it('should clear state if the user is internal and an internal role is selected', () => {
    component.user = MockFactory.getMockUserInternal();

    component.changeCustomer(CustomerRole.internal, 123, 456);
    expect(component.stateService.effectiveParentCustomer.id).toEqual(0);
    expect(component.stateService.effectiveChildCustomer.id).toEqual(0);
  });

  it('should set parent and child customer ids as passed if the user is internal and an external role is selected', () => {
    component.user = MockFactory.getMockUserInternal();
    component.changeCustomer(CustomerRole.manufacturer, 123, 456);

    expect(component.stateService.effectiveParentCustomer.id).toEqual(123);
    expect(component.stateService.effectiveChildCustomer.id).toEqual(456);
  });

  it('should set only the child customer id as passed if the user is external', () => {
    component.user = MockFactory.getMockUserManufacturer();
    //because of mock, need to set this explicitly
    component.stateService.setEffectiveParentCustomer({
      name: component.user.customerCName,
      id: component.user.customerId,
      role: CustomerRole[component.user.customerRole]
    });

    component.changeCustomer(CustomerRole.manufacturer, 123, 456);

    expect(component.stateService.effectiveParentCustomer.id).toEqual(component.user.customerId);
    expect(component.stateService.effectiveChildCustomer.id).toEqual(456);
  });
});
