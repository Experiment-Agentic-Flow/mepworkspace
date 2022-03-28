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
import { ChooseCompanyViewModel } from '../../models/choose-company-view-model';
import { MockFactory } from '../../../../../src/testing/mock-factory';
import { CustomerViewModel } from '../../../../../src/app/models/customer-view-model';
import { CustomerRole } from '../../../../../src/app/models/customer-role';

describe('ChooseCompanyComponent', () => {
  let component: ChooseCompanyComponent;
  let fixture: ComponentFixture<ChooseCompanyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ChooseCompanyComponent],
      providers: [
        { provide: CustomerService, useClass: MockCustomerService },
        { provide: ErrorService, useClass: MockErrorService },
        { provide: ReportsService, useClass: MockReportsService },
        { provide: StateService, useClass: MockStateService },
      ],
      imports: [FormsModule, ReactiveFormsModule, TypeaheadModule.forRoot()]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChooseCompanyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return false from isUserExternal when initted with an internal user', () => {
    component.initForm(new ChooseCompanyViewModel(), MockFactory.getMockUserInternal(), [], []);
    expect(component.isUserExternal).toEqual(false);
  });

  it('should return true from isUserExternal when initted with an external user', () => {
    component.initForm(new ChooseCompanyViewModel(), MockFactory.getMockUserContractor(), [], []);
    expect(component.isUserExternal).toEqual(true);

    component.initForm(new ChooseCompanyViewModel(), MockFactory.getMockUserDistributor(), [], []);
    expect(component.isUserExternal).toEqual(true);

    component.initForm(new ChooseCompanyViewModel(), MockFactory.getMockUserManufacturer(), [], []);
    expect(component.isUserExternal).toEqual(true);
  });

  it('should return true from isUserExternal when initted with no user', () => {
    component.initForm(new ChooseCompanyViewModel(), null, [], []);
    expect(component.isUserExternal).toEqual(true);
  });

  it('should set disableParentControl and disableRoleControl to true when calling initForm with an external user', () => {
    component.initForm(new ChooseCompanyViewModel(), MockFactory.getMockUserContractor(), [], []);
    expect(component.disableParentControl).toEqual(true);
    expect(component.disableRoleControl).toEqual(true);

    component.initForm(new ChooseCompanyViewModel(), MockFactory.getMockUserDistributor(), [], []);
    expect(component.disableParentControl).toEqual(true);
    expect(component.disableRoleControl).toEqual(true);

    component.initForm(new ChooseCompanyViewModel(), MockFactory.getMockUserManufacturer(), [], []);
    expect(component.disableParentControl).toEqual(true);
    expect(component.disableRoleControl).toEqual(true);
  });

  it('should set disableParentControl and disableRoleControl to false when calling initForm with an internal user', () => {
    component.initForm(new ChooseCompanyViewModel(), MockFactory.getMockUserInternal(), [], []);
    expect(component.disableParentControl).toEqual(false);
    expect(component.disableRoleControl).toEqual(false);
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

  it('should call initExternalUser when calling initForm with an external user', () => {
    const spy = spyOn(component, 'initExternalUser');

    component.initForm(new ChooseCompanyViewModel(), MockFactory.getMockUserContractor(), [], []);
    expect(spy).toHaveBeenCalled();

    component.initForm(new ChooseCompanyViewModel(), MockFactory.getMockUserDistributor(), [], []);
    expect(spy).toHaveBeenCalled();

    component.initForm(new ChooseCompanyViewModel(), MockFactory.getMockUserManufacturer(), [], []);
    expect(spy).toHaveBeenCalled();
  });

  it('should call initInternalUser when calling initForm with an internal user', () => {
    const spy = spyOn(component, 'initInternalUser');

    component.initForm(new ChooseCompanyViewModel(), MockFactory.getMockUserInternal(), [], []);
    expect(spy).toHaveBeenCalled();
  });

  it('should set parentCustomer when calling initExternalUser', () => {
    const mockCustomer = MockFactory.getMockCustomerManufacturer();
    component.viewModel.parentCustomerId = mockCustomer.id;
    component.childCustomers = [mockCustomer];

    component.initExternalUser();
    expect(component.parentCustomer).toEqual(mockCustomer);

    component.viewModel.parentCustomerId = -1;
    component.initExternalUser();
    expect(component.parentCustomer).toEqual(new CustomerViewModel());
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

  it('should set childCustomers when calling setChildCustomers', () => {
    const child1 = MockFactory.getMockCustomerManufacturer();
    const child2 = { ...child1 };
    child2.id = 123456;

    component.setChildCustomers([child1, child2]);
    expect(component.childCustomers.length).toEqual(2);
    expect(component.childCustomers[0].id).toEqual(child1.id);
    expect(component.childCustomers[1].id).toEqual(child2.id);
  });

  it('should return true from formGroup.valid after init', () => {
    const customer = MockFactory.getMockUserContractor();
    const viewModel = {
      roleFriendlyName: CustomerRole.manufacturer,
      parentCustomerId: customer.customerId,
      childCustomerId: customer.customerId
    } as ChooseCompanyViewModel;

    component.initForm(viewModel, customer, [], []);
    expect(component.formGroup.valid).toEqual(true);
  });

  it('should return false from isValid when parentCustomer.id === null', () => {
    component.parentCustomer.id = null;
    expect(component.isValid()).toEqual(false);
  });

  it('should emit a closeEvent when calling close()', () => {
    spyOn(component.closeEvent, 'emit');
    component.close();
    expect(component.closeEvent.emit).toHaveBeenCalled();
  });

  it('should emit a saveEvent when calling save()', () => {
    spyOn(component.saveEvent, 'emit');
    component.save();
    expect(component.saveEvent.emit).toHaveBeenCalled();
  });
});
