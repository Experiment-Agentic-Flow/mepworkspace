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
      ],
      imports: [FormsModule, ReactiveFormsModule, TypeaheadModule.forRoot()]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChooseCompanyComponent);
    component = fixture.componentInstance;
    mockStateService.setEffectiveRole(CustomerRole.manufacturer);
    mockStateService.setEffectiveParentCustomerId('999');
    mockStateService.setEffectiveChildCustomerId('888');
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
    component.initForm(MockFactory.getMockUserInternal(), [], []);
    expect(component.isUserExternal).toEqual(false);
  });

  it('should return true from isUserExternal when initted with an external user', () => {
    component.initForm(MockFactory.getMockUserContractor(), [], []);
    expect(component.isUserExternal).toEqual(true);

    component.initForm(MockFactory.getMockUserDistributor(), [], []);
    expect(component.isUserExternal).toEqual(true);

    component.initForm(MockFactory.getMockUserManufacturer(), [], []);
    expect(component.isUserExternal).toEqual(true);
  });

  it('should return true from isUserExternal when initted with no user', () => {
    component.initForm( null, [], []);
    expect(component.isUserExternal).toEqual(true);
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

  it('should call initUser when calling initForm with an external user', () => {
    const spy = spyOn(component, 'initUser');

    component.initForm(MockFactory.getMockUserContractor(), [], []);
    expect(spy).toHaveBeenCalled();

    component.initForm(MockFactory.getMockUserDistributor(), [], []);
    expect(spy).toHaveBeenCalled();

    component.initForm(MockFactory.getMockUserManufacturer(), [], []);
    expect(spy).toHaveBeenCalled();
  });

  it('should set parentCustomer when calling initExternalUser', () => {
    const mockCustomer = MockFactory.getMockCustomerManufacturer();
    component.viewModel.parentCustomerId = mockCustomer.id;
    component.childCustomers = [mockCustomer];

    component.initUser();
    expect(component.parentCustomer).toEqual(mockCustomer);

    component.viewModel.parentCustomerId = -1;
    component.initUser();
    expect(component.parentCustomer).toEqual(new CustomerViewModel());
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

  it('should return true from formGroup.valid after init', () => {
    const customer = MockFactory.getMockUserContractor();

    component.initForm(customer, [], []);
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

  it('should set parentCustomer to empty if there is no customer returned from getCustomerForId', () => {
    const spy = spyOn(component, 'getCustomerForId').and.returnValue(null);
    component.initUser();
    expect(component.parentCustomer).toEqual(new CustomerViewModel());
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
});
