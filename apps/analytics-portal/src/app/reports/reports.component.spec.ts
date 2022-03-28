import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ReportsComponent } from './reports.component';
import { UserService } from '../services/user.service';
import { StateService } from '../services/state.service';
import { MockUserService } from '../../../src/testing/mocks/mock-user.service';
import { MockStateService } from '../../../src/testing/mocks/mock-state.service';
import { MockModalService } from '../../../src/testing/mocks/mock-modal.service';
import { MockErrorService } from '../../../src/testing/mocks/mock-error.service';
import { MockReportsService } from '../../../src/testing/mocks/mock-reports.service';
import { MockCustomerService } from '../../../src/testing/mocks/mock-customer.service';
import { MockLogService } from '../../../src/testing/mocks/mock-log.service';
import { MockStorageService } from '../../../src/testing/mocks/mock-storage.service';
import { CustomerService } from '../services/customer.service';
import { ErrorService } from '../services/error.service';
import { LogService } from '../services/log.service';
import { ModalService } from '../services/modal.service';
import { ReportsService } from '../services/reports.service';
import { StorageService } from '../services/storage.service';
import { MockFactory } from '../../../src/testing/mock-factory';
import { CustomerRole } from '../models/customer-role';
import { ChooseCompanyComponent } from './components/choose-company/choose-company.component';
import * as models from 'powerbi-models';
import { of } from 'rxjs';
import { Page } from 'powerbi-client';

describe('ReportsComponent', () => {
  let component: ReportsComponent;
  let fixture: ComponentFixture<ReportsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReportsComponent, ChooseCompanyComponent],
      providers: [BsModalService,
        { provide: CustomerService, useClass: MockCustomerService },
        { provide: ErrorService, useClass: MockErrorService },
        { provide: LogService, useClass: MockLogService },
        { provide: ModalService, useClass: MockModalService },
        { provide: ReportsService, useClass: MockReportsService },
        { provide: StateService, useClass: MockStateService },
        { provide: StorageService, useClass: MockStorageService },
        { provide: UserService, useClass: MockUserService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    sessionStorage.clear();
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return true with an internal user when calling isUserInternal', () => {
    component.user = MockFactory.getMockUserInternal();
    expect(component.isUserInternal).toEqual(true);
  });

  it('should return false with an external user when calling isUserInternal', () => {
    component.user = MockFactory.getMockUserContractor();
    expect(component.isUserInternal).toEqual(false);

    component.user = MockFactory.getMockUserDistributor();
    expect(component.isUserInternal).toEqual(false);

    component.user = MockFactory.getMockUserManufacturer();
    expect(component.isUserInternal).toEqual(false);
  });

  it('should return true with an internal role when calling isInternalRoleSelected', () => {
    component.currentRole = CustomerRole.internal;
    expect(component.isInternalRoleSelected).toEqual(true);
  });

  it('should return false with an external role when calling isInternalRoleSelected', () => {
    component.currentRole = CustomerRole.contractor;
    expect(component.isInternalRoleSelected).toEqual(false);

    component.currentRole = CustomerRole.distributor;
    expect(component.isInternalRoleSelected).toEqual(false);

    component.currentRole = CustomerRole.manufacturer;
    expect(component.isInternalRoleSelected).toEqual(false);
  });

  it('should return true from isChildCustomerSelected when currentParentCustomerId is different from currentChildCustomerId', () => {
    component.currentParentCustomerId = 999;
    component.currentChildCustomerId = 998;
    expect(component.isChildCustomerSelected).toEqual(true);
  });

  it('should return false from isChildCustomerSelected when currentParentCustomerId is the same as currentChildCustomerId', () => {
    component.currentParentCustomerId = 999;
    component.currentChildCustomerId = 999;
    expect(component.isChildCustomerSelected).toEqual(false);
  });

  it('should return true from showBookmarkButtons when the bookmarkState is set and the user is external', () => {
    component.isBookmarkStateSet = true;
    component.user = MockFactory.getMockUserContractor();
    expect(component.showBookmarkButtons).toEqual(true);

    component.user = MockFactory.getMockUserDistributor();
    expect(component.showBookmarkButtons).toEqual(true);

    component.user = MockFactory.getMockUserManufacturer();
    expect(component.showBookmarkButtons).toEqual(true);
  });

  it('should return false from showBookmarkButtons when the bookmarkState is not set or the user is internal', () => {
    component.isBookmarkStateSet = false;
    component.user = MockFactory.getMockUserContractor();
    expect(component.showBookmarkButtons).toEqual(false);

    component.isBookmarkStateSet = true;
    component.user = MockFactory.getMockUserInternal();
    expect(component.showBookmarkButtons).toEqual(false);
  });

  it('should trigger onResize method when window is resized', () => {
    const spy = spyOn(component, 'onResize');
    window.dispatchEvent(new Event('resize'));
    expect(spy).toHaveBeenCalled();
  });

  it('should set the user on initUserData', () => {
    const user = MockFactory.getMockUserContractor();
    component.initUserData(user);
    expect(component.user).toEqual(user);
  });

  it('should set currentRole properly for a contractor on initUserData', () => {
    const mock = TestBed.inject(CustomerService);
    spyOn(mock, 'getCustomerRoleFromString').and.returnValue(CustomerRole.contractor);
    component.initUserData(MockFactory.getMockUserContractor());
    expect(component.currentRole).toEqual(CustomerRole.contractor);
  });

  it('should set currentRole properly for a distributor on initUserData', () => {
    const mock = TestBed.inject(CustomerService);
    spyOn(mock, 'getCustomerRoleFromString').and.returnValue(CustomerRole.distributor);
    component.initUserData(MockFactory.getMockUserDistributor());
    expect(component.currentRole).toEqual(CustomerRole.distributor);
  });

  it('should set currentRole properly for a manufacturer on initUserData', () => {
    const mock = TestBed.inject(CustomerService);
    spyOn(mock, 'getCustomerRoleFromString').and.returnValue(CustomerRole.manufacturer);
    component.initUserData(MockFactory.getMockUserManufacturer());
    expect(component.currentRole).toEqual(CustomerRole.manufacturer);
  });

  it('should set currentRole properly for a internal user on initUserData with empty storage', () => {
    const mockCustomerService = TestBed.inject(CustomerService);
    spyOn(mockCustomerService, 'getCustomerRoleFromString').and.returnValue(CustomerRole.internal);

    const mockStorageService = TestBed.inject(StorageService);
    spyOn(mockStorageService, 'getReportRoleChoice').and.returnValue(null);

    component.initUserData(MockFactory.getMockUserInternal());
    expect(component.currentRole).toEqual(CustomerRole.internal);
  });

  it('should set currentRole properly for a internal user on initUserData with a stored role', () => {
    const mockCustomerService = TestBed.inject(CustomerService);
    spyOn(mockCustomerService, 'getCustomerRoleFromString').and.returnValue(CustomerRole.internal);

    const mockStorageService = TestBed.inject(StorageService);
    spyOn(mockStorageService, 'getReportRoleChoice').and.returnValue(CustomerRole.manufacturer);

    component.initUserData(MockFactory.getMockUserInternal());
    expect(component.currentRole).toEqual(CustomerRole.manufacturer);
  });

  it('should set customerIds properly for a internal user on initUserData with empty storage', () => {
    const user = MockFactory.getMockUserInternal();
    const mockStorageService = TestBed.inject(StorageService);
    spyOn(mockStorageService, 'getReportParentCustomerId').and.returnValue(null);
    spyOn(mockStorageService, 'getReportChildCustomerId').and.returnValue(null);

    component.initUserData(user);
    expect(component.currentParentCustomerId).toEqual(user.customerId);
    expect(component.currentChildCustomerId).toEqual(user.customerId);
  });

  it('should set customerIds properly for a internal user on initUserData with stored values', () => {
    const user = MockFactory.getMockUserInternal();
    const mockStorageService = TestBed.inject(StorageService);
    spyOn(mockStorageService, 'getReportParentCustomerId').and.returnValue('999');
    spyOn(mockStorageService, 'getReportChildCustomerId').and.returnValue('888');

    component.initUserData(user);
    expect(component.currentParentCustomerId).toEqual(999);
    expect(component.currentChildCustomerId).toEqual(888);
  });

  it('should set the reports when calling initReportDisplay', () => {
    const mockReports = MockFactory.getMockAllReports();
    component.initReportDisplay(mockReports, []);
    expect(component.reports).toEqual(mockReports);
  });

  it('should set the child customers when calling initReportDisplay', () => {
    const mockReports = MockFactory.getMockAllReports();
    const mockCustomers = [MockFactory.getMockCustomerDistributor()];
    component.initReportDisplay(mockReports, mockCustomers);
    expect(component.childCustomers).toEqual(mockCustomers);
  });

  it('should set showChooseCompanyButton to true for external users with child customers when calling initReportDisplay', () => {
    const mockReports = MockFactory.getMockAllReports();
    const mockCustomers = [MockFactory.getMockCustomerDistributor(), MockFactory.getMockCustomerDistributor()];
    component.user = MockFactory.getMockUserManufacturer();
    component.initReportDisplay(mockReports, mockCustomers);
    expect(component.showChooseCompanyButton).toEqual(true);
  });

  it('should set showChooseCompanyButton to true for internal users when calling initReportDisplay', () => {
    const mockReports = MockFactory.getMockAllReports();
    component.user = MockFactory.getMockUserInternal();
    component.initReportDisplay(mockReports, []);
    expect(component.showChooseCompanyButton).toEqual(true);
  });

  it('should set showChooseCompanyButton to false for external users with no child customers when calling initReportDisplay', () => {
    const mockReports = MockFactory.getMockAllReports();
    const mockCustomers = [MockFactory.getMockCustomerDistributor()];
    component.user = MockFactory.getMockUserManufacturer();
    component.initReportDisplay(mockReports, mockCustomers);
    expect(component.showChooseCompanyButton).toEqual(false);
  });

  it('should show a modal window when calling showChooseCompany', () => {
    const mockModalService = TestBed.inject(ModalService);
    const modal = TestBed.createComponent(ChooseCompanyComponent);
    const mockModalRef = {
      content: modal.componentInstance
    } as BsModalRef;

    const spy = spyOn(mockModalService, 'show').and.returnValue(mockModalRef);
    component.showChooseCompany();
    expect(spy).toHaveBeenCalled();
  });

  it('should close the modal window when the closeEvent is emitted', () => {
    const mockModalService = TestBed.inject(ModalService);
    const modal = TestBed.createComponent(ChooseCompanyComponent);
    const mockModalRef = {
      content: modal.componentInstance
    } as BsModalRef;

    spyOn(mockModalService, 'show').and.returnValue(mockModalRef);
    const spy = spyOn(mockModalService, 'hide');
    component.showChooseCompany();
    mockModalRef.content.closeEvent.emit();
    expect(spy).toHaveBeenCalled();
  });

  it('should set childCustomerId when calling changeCustomer', () => {
    component.changeCustomer(CustomerRole.distributor, 999, 888);
    expect(component.currentChildCustomerId).toEqual(888);
  });

  it('should set childCustomerId when calling changeCustomer as an internal user', () => {
    component.user = MockFactory.getMockUserInternal();
    component.changeCustomer(CustomerRole.distributor, 999, 888);
    expect(component.currentRole).toEqual(CustomerRole.distributor);
  });

  it('should set childCustomerId when calling changeCustomer', () => {
    component.user = MockFactory.getMockUserInternal();
    component.changeCustomer(CustomerRole.distributor, 999, 888);
    expect(component.currentParentCustomerId).toEqual(999);
  });

  it('should set reportLayoutType when calling handleWindowResize', () => {
    const newLayoutType = models.LayoutType.MobilePortrait;
    spyOn(component, 'getReportLayoutType').and.returnValue(newLayoutType);
    component.handleWindowResize();
    expect(component.reportLayoutType).toEqual(newLayoutType);
  });

  it('should not call displayReport when calling handleWindowResize with the same LayoutType', () => {
    const newLayoutType = models.LayoutType.Master;
    spyOn(component, 'getReportLayoutType').and.returnValue(newLayoutType);
    const spy = spyOn(component, 'displayReport');
    component.handleWindowResize();
    expect(spy).not.toHaveBeenCalled();
  });

  it('should call embedPowerBIReportInternal when calling displayReport as an internal user', () => {
    component.user = MockFactory.getMockUserInternal();
    const spy = spyOn(component, 'embedPowerBIReportInternal');
    component.displayReport();
    expect(spy).toHaveBeenCalledWith();
  });

  it('should call embedPowerBIReportChild when calling displayReport as an external user with child companies', () => {
    component.user = MockFactory.getMockUserManufacturer();
    component.currentChildCustomerId = 999;
    component.currentParentCustomerId = 888;
    const spy = spyOn(component, 'embedPowerBIReportChild');
    component.displayReport();
    expect(spy).toHaveBeenCalledWith();
  });

  it('should call embedPowerBIReport when calling displayReport as an external user with no child companies', () => {
    component.user = MockFactory.getMockUserManufacturer();
    component.currentChildCustomerId = 999;
    component.currentParentCustomerId = 999;
    const spy = spyOn(component, 'embedPowerBIReport');
    component.displayReport();
    expect(spy).toHaveBeenCalledWith();
  });

  it('should the callback function when calling displayReport with a callback function', async () => {
    const test = {
      callback: () => { }
    };

    const spy = spyOn(test, 'callback');
    component.displayReport(test.callback);
    expect(spy).toHaveBeenCalled();
  });

  it('should LayoutType.Master when calling getReportLayoutType with a viewWidth > 576', async () => {
    const result = component.getReportLayoutType(600);
    expect(result).toEqual(models.LayoutType.Master);
  });

  it('should LayoutType.Master when calling getReportLayoutType with a viewWidth == 576', async () => {
    const result = component.getReportLayoutType(576);
    expect(result).toEqual(models.LayoutType.MobilePortrait);
  });

  it('should LayoutType.Master when calling getReportLayoutType with a viewWidth < 576', async () => {
    const result = component.getReportLayoutType(400);
    expect(result).toEqual(models.LayoutType.MobilePortrait);
  });

  it('should call putUserViewModel when calling updateBookMark', async () => {
    const spy = spyOn(component.reportsService, 'putBookmark').and.returnValue(of({}));
    component.updateBookMark();
    expect(spy).toHaveBeenCalled();
  });

  it('should toggle isPageBookmarked when calling updateBookMark', async () => {
    spyOn(component.userService, 'putUserViewModel').and.returnValue(of(component.user));
    const original = component.isPageBookmarked;
    component.updateBookMark();
    expect(component.isPageBookmarked).toEqual(!original);
  });

  it('should call logService.writeLine when calling setTokenExpirationListener', async () => {
    const spy = spyOn(component.logService, 'writeLine');
    component.setTokenExpirationListener();
    expect(spy).toHaveBeenCalled();
  });

  it('should set reportBookmarkName when calling setBookmarkState', async () => {
    const pages = [{
      displayName: 'A',
      name: 'A'
    } as models.IReportBookmark, {
      displayName: 'B',
      name: 'B'
    } as models.IReportBookmark];

    const newPage = {
      displayName: 'B',
      name: 'B'
    } as Page;

    component.setBookmarkState(pages, newPage);
    expect(component.reportBookmarkName).toEqual(newPage.name);
  });

  it('should set isPageBookmarked to true when calling setBookmarkState when the bookmark matches user.userBookmark', async () => {
    const pages = [{
      displayName: 'A',
      name: 'A'
    } as models.IReportBookmark, {
      displayName: 'B',
      name: 'B'
    } as models.IReportBookmark];

    const newPage = {
      displayName: 'B',
      name: 'B'
    } as Page;

    component.user.userBookmark = 'B';
    component.setBookmarkState(pages, newPage);
    expect(component.isPageBookmarked).toEqual(true);
  });

  it('should set isPageBookmarked to false when calling setBookmarkState when the bookmark doesnt match user.userBookmark', async () => {
    const pages = [{
      displayName: 'A',
      name: 'A'
    } as models.IReportBookmark, {
      displayName: 'B',
      name: 'B'
    } as models.IReportBookmark];

    const newPage = {
      displayName: 'C',
      name: 'C'
    } as Page;

    component.user.userBookmark = 'D';
    component.setBookmarkState(pages, newPage);
    expect(component.isPageBookmarked).toEqual(false);
  });
});
