import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { BsModalRef, ModalModule } from 'ngx-bootstrap/modal';
import { MockFactory } from '../../../../testing/mock-factory';
import { MockCustomerService } from '../../../../testing/mocks/mock-customer.service';
import { MockErrorService } from '../../../../testing/mocks/mock-error.service';
import { MockLogService } from '../../../../testing/mocks/mock-log.service';
import { MockModalService } from '../../../../testing/mocks/mock-modal.service';
import { MockReportsService } from '../../../../testing/mocks/mock-reports.service';
import { MockStateService } from '../../../../testing/mocks/mock-state.service';
import { MockStorageService } from '../../../../testing/mocks/mock-storage.service';
import { MockUserService } from '../../../../testing/mocks/mock-user.service';
import { CustomerRole } from '../../../models/customer-role';
import { CustomerService } from '../../../services/customer.service';
import { ErrorService } from '../../../services/error.service';
import { LogService } from '../../../services/log.service';
import { ModalService } from '../../../services/modal.service';
import { ReportsService } from '../../../services/reports.service';
import { StateService } from '../../../services/state.service';
import { StorageService } from '../../../services/storage.service';
import * as models from 'powerbi-models';
import { ReportsTabbedComponent } from './reports-tabbed.component';
import { of, throwError } from 'rxjs';
import { ReportViewModel } from '../../../models/report-view-model';
import { ErrorComponent } from '../../../shared/error/error.component';
import { RouterTestingModule } from '@angular/router/testing';
import { EmbedTokenViewModel } from '../../../models/embed-token-view-model';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { InternalNotificationService } from '../../../services/internal-notification.service';
import { MockInternalNotificationService } from '../../../../testing/mocks/mock-internal-notification.service';

describe('ReportsTabbedComponent', () => {
  let component: ReportsTabbedComponent;
  let fixture: ComponentFixture<ReportsTabbedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReportsTabbedComponent ],
      providers: [
        { provide: CustomerService, useClass: MockCustomerService },
        { provide: ErrorService, useClass: MockErrorService },
        { provide: LogService, useClass: MockLogService },
        { provide: ReportsService, useClass: MockReportsService },
        { provide: StateService, useClass: MockStateService },
        { provide: StorageService, useClass: MockStorageService },
        { provide: ModalService, useClass: MockModalService},
        { provide: InternalNotificationService, useClass: MockInternalNotificationService}
      ],
      imports: [HttpClientModule,
        TabsModule.forRoot(),
        RouterTestingModule.withRoutes([
        {path: 'error', component: ErrorComponent},
        {path: 'dummy', component: ReportsTabbedComponent},
        {path: 'quotes', component: ReportsTabbedComponent}
      ])],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();
  });

  beforeEach(() => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date());
    fixture = TestBed.createComponent(ReportsTabbedComponent);
    component = fixture.componentInstance;
    component.stateService.setEffectiveParentCustomer(MockFactory.getParentCompany());
    component.stateService.setEffectiveChildCustomer(MockFactory.getChildCompany());
    component.stateService.setEffectiveRole(CustomerRole.manufacturer);
    fixture.detectChanges();
  });

  afterEach(() => {
    sessionStorage.clear();
    jasmine.clock().uninstall();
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
    const mock = TestBed.inject(StateService);
    mock.setEffectiveParentCustomer({
      id: 999,
      name: 'internaltest',
      role: CustomerRole.internal
    });
    expect(component.isInternalRoleSelected).toEqual(true);
  });

  it('should return false with an external role when calling isInternalRoleSelected', () => {
    const mock = TestBed.inject(StateService);

    mock.setEffectiveParentCustomer({
      id: 999,
      name: 'test',
      role: CustomerRole.manufacturer
    });

    expect(component.isInternalRoleSelected).toEqual(false);
  });

  it('should return true from isChildCustomerSelected when currentParentCustomerId is different from currentChildCustomerId', () => {
    const mock = TestBed.inject(StateService);
    mock.setEffectiveParentCustomer(MockFactory.getParentCompany());
    mock.setEffectiveChildCustomer(MockFactory.getChildCompany());
    expect(component.isChildCustomerSelected).toEqual(true);
  });

  it('should return false from isChildCustomerSelected when currentParentCustomerId is the same as currentChildCustomerId', () => {
    const mock = TestBed.inject(StateService);
    mock.setEffectiveParentCustomer(MockFactory.getParentCompany());
    mock.setEffectiveChildCustomer(MockFactory.getParentCompany());
    expect(component.isChildCustomerSelected).toEqual(false);
  });

  it('should create 6 tabs when manufacturer role is selected', () => {
    component.stateService.setEffectiveRole(CustomerRole.manufacturer);
    component.createTabs();
    expect(component.reportTabs.length).toEqual(7);
  });

  it('should create 3 tabs when contractor role is selected', () => {
    component.stateService.setEffectiveRole(CustomerRole.contractor);
    component.createTabs();
    expect(component.reportTabs.length).toEqual(3);
  });

  it('should create 8 tabs when internal role is selected', () => {
    component.stateService.setEffectiveRole(CustomerRole.internal);
    component.createTabs();
    expect(component.reportTabs.length).toEqual(8);
  });

  it('should show an error in createTabs if role is not manufacturer or contractor', () => {
    component.stateService.setEffectiveRole(CustomerRole.distributor);
    component.createTabs();

    expect(component.showError).toEqual(true);
  });

  it('should trigger onResize method when window is resized', () => {
    const spy = spyOn(component, 'onResize').and.callThrough();
    window.dispatchEvent(new Event('resize'));
    expect(spy).toHaveBeenCalled();
  });

  it('should set the user on initUserData', () => {
    const user = MockFactory.getMockUserContractor();
    component.initUserData(user);
    expect(component.user).toEqual(user);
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

  it('should call embedPowerBIReportChild when calling displayReport as an external user with child companies', () => {
    component.user = MockFactory.getMockUserManufacturer();
    const state = TestBed.inject(StateService);
    state.setEffectiveChildCustomer({
      name: 'test',
      id: 999,
      role: CustomerRole.manufacturer
    });
    state.setEffectiveParentCustomer({
      name: 'testchild',
      id: 888,
      role: CustomerRole.manufacturer
    });
    const spy = spyOn(component, 'embedPowerBIReportChild');
    component.displayReport();
    expect(spy).toHaveBeenCalledWith();
  });

  it('should call embedPowerBIReportInternal when calling displayReport as an internal user', () => {
    component.user = MockFactory.getMockUserInternal();
    component.stateService.setEffectiveRole(CustomerRole.internal);
    const spy = spyOn(component, 'embedPowerBIReportInternal');
    component.displayReport();
    expect(spy).toHaveBeenCalledWith();
  });

  it('should call embedPowerBIReport when calling displayReport as an external user with no child companies', () => {
    component.user = MockFactory.getMockUserManufacturer();
    const state = TestBed.inject(StateService);
    state.setEffectiveChildCustomer(MockFactory.getParentCompany());
    state.setEffectiveParentCustomer(MockFactory.getParentCompany());
    const spy = spyOn(component, 'embedPowerBIReport');
    component.displayReport();
    expect(spy).toHaveBeenCalledWith();
  });

  it('should not call embedPowerBIReport when calling displayReport on a disabled tab', () => {
    component.user = MockFactory.getMockUserManufacturer();
    const state = TestBed.inject(StateService);
    state.setEffectiveChildCustomer({
      name: 'test',
      id: 999,
      role: CustomerRole.manufacturer
    });
    state.setEffectiveParentCustomer({
      name: 'test',
      id: 999,
      role: CustomerRole.manufacturer
    });

    component.user.customerIsPremium = false;
    component.createTabs();
    component.routeChange('quotes');

    const spy = spyOn(component, 'embedPowerBIReport');
    component.displayReport();
    expect(spy).not.toHaveBeenCalledWith();
  });

  it('should show an error when calling embedPowerBIReportInternal and receiving an error from the report service', () => {
    const state = TestBed.inject(StateService);
    state.setEffectiveChildCustomer(MockFactory.getChildCompany());
    state.setEffectiveParentCustomer(MockFactory.getParentCompany());
    state.setEffectiveRole(CustomerRole.manufacturer);
    const spy = spyOn(component.reportsService, 'getInternalEmbedReport').and.returnValue(throwError({status: 404}));
    component.embedPowerBIReportInternal();
    expect(component.showError).toEqual(true);
  });

  it('should show an error when calling embedPowerBIReport and receiving an error from the report service', () => {
    const spy = spyOn(component.reportsService, 'getEmbedReport').and.returnValue(throwError({status: 404}));
    component.embedPowerBIReport();
    expect(component.showError).toEqual(true);
  });

  it('should show an error when calling embedPowerBIReportChild and receiving an error from the report service', () => {
    const state = TestBed.inject(StateService);
    state.setEffectiveChildCustomer(MockFactory.getChildCompany());
    state.setEffectiveParentCustomer(MockFactory.getParentCompany());
    const spy = spyOn(component.reportsService, 'getChildEmbedReport').and.returnValue(throwError({status: 404}));
    component.embedPowerBIReportChild();
    expect(component.showError).toEqual(true);
  });

  it('should return the first report for a given role in getReportIdForRole', () => {
    const report1 = new ReportViewModel();
    report1.friendlyName = CustomerRole.manufacturer;
    report1.id = 'id1';
    const report2 = new ReportViewModel();
    report2.friendlyName = CustomerRole.contractor;
    report2.id = 'id2';
    component.reports = [report1, report2];

    expect(component.getReportIdForRole(CustomerRole.contractor)).toEqual(report2.id);
  });

  it('should return null if no reports are found in getReportIdForRole', () => {
    const report1 = new ReportViewModel();
    report1.friendlyName = CustomerRole.manufacturer;
    report1.id = 'id1';
    const report2 = new ReportViewModel();
    report2.friendlyName = CustomerRole.manufacturer;
    report2.id = 'id2';
    component.reports = [report1, report2];

    expect(component.getReportIdForRole(CustomerRole.contractor)).toEqual(null);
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

  it('should call logService.writeLine when calling setTokenExpirationListener', async () => {
    const spy = spyOn(component.logService, 'writeLine');
    component.setTokenExpirationListener();
    expect(spy).toHaveBeenCalled();
  });

  it('should call displayReport when calling setTokenExpirationListener after expiration', async () => {
    const spy = spyOn(component, 'displayReport');
    const state = TestBed.inject(StateService);
    state.setCurrentUser(MockFactory.getMockUserInternal());
    component.embedToken = {
      token: 'token',
      expiration: (new Date()).toString()
    };
    component.setTokenExpirationListener(10);
    expect(spy).toHaveBeenCalled();
  });

  it('should assign an element to every tab when calling addElementsToTabs', async () => {
    component.addElementsToTabs();

    for(const tab of component.reportTabs){
      expect(tab.element).not.toBeNull();
    }
  });

  it('should call displayReport in routeChange if a tab is being navigated to for the first time', async () => {
    const spy = spyOn(component, 'displayReport');
    component.routeChange('quotes');
    expect(spy).toHaveBeenCalled();
  });

  it('should not call displayReport in routeChange if a tab is not being navigated to for the first time', async () => {
    component.routeChange('quotes');
    const spy = spyOn(component, 'displayReport');
    component.routeChange('quotes');
    expect(spy).not.toHaveBeenCalled();
  });

  it('should call requestPremium in sendMarketingEmail', () => {
    const spy = spyOn(component.internalNotificationService, 'sendRequestPremium').and.returnValue(of(''));
    component.sendMarketingEmail('test');
    expect(spy).toHaveBeenCalledWith('test');
  });

  it('should navigate to the error page if requestPremium fails', () => {
    spyOn(component.internalNotificationService, 'sendRequestPremium').and.returnValue(throwError({status:500}));
    const spy = spyOn(component.errorService, 'navigateToErrorPage');
    component.sendMarketingEmail('test');
    expect(spy).toHaveBeenCalled();
  });
});
