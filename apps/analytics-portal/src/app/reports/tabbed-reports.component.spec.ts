import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockFactory } from '../../testing/mock-factory';
import { MockCustomerService } from '../../testing/mocks/mock-customer.service';
import { MockErrorService } from '../../testing/mocks/mock-error.service';
import { MockLogService } from '../../testing/mocks/mock-log.service';
import { MockModalService } from '../../testing/mocks/mock-modal.service';
import { MockReportsService } from '../../testing/mocks/mock-reports.service';
import { MockStateService } from '../../testing/mocks/mock-state.service';
import { MockStorageService } from '../../testing/mocks/mock-storage.service';
import { CustomerRole } from '../models/customer-role';
import { CustomerService } from '../services/customer.service';
import { ErrorService } from '../services/error.service';
import { LogService } from '../services/log.service';
import { ModalService } from '../services/modal.service';
import { ReportsService } from '../services/reports.service';
import { StateService } from '../services/state.service';
import { StorageService } from '../services/storage.service';
import * as models from 'powerbi-models';
import { TabbedReportsComponent } from './tabbed-reports.component';
import { of, throwError } from 'rxjs';
import { ErrorComponent } from '../shared/error/error.component';
import { RouterTestingModule } from '@angular/router/testing';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { InternalNotificationService } from '../services/internal-notification.service';
import { MockInternalNotificationService } from '../../testing/mocks/mock-internal-notification.service';
import { CustomerFeatureType } from '../models/customer-feature-type';

describe('ReportsTabbedComponent', () => {
  let component: TabbedReportsComponent;
  let fixture: ComponentFixture<TabbedReportsComponent>;
  const dummyElement = document.createElement('div');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TabbedReportsComponent],
      providers: [
        { provide: CustomerService, useClass: MockCustomerService },
        { provide: ErrorService, useClass: MockErrorService },
        { provide: LogService, useClass: MockLogService },
        { provide: ReportsService, useClass: MockReportsService },
        { provide: StateService, useClass: MockStateService },
        { provide: StorageService, useClass: MockStorageService },
        { provide: ModalService, useClass: MockModalService },
        { provide: InternalNotificationService, useClass: MockInternalNotificationService },
        provideZoneChangeDetection(),
      ],
      imports: [
        HttpClientModule,
        TabsModule.forRoot(),
        RouterTestingModule.withRoutes([
          { path: 'error', component: ErrorComponent },
          { path: 'dummy', component: TabbedReportsComponent },
          { path: 'quotes', component: TabbedReportsComponent },
        ]),
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date());
    fixture = TestBed.createComponent(TabbedReportsComponent);
    component = fixture.componentInstance;
    component.stateService.setEffectiveParentCustomer(MockFactory.getParentCompany());
    component.stateService.setEffectiveChildCustomer(MockFactory.getChildCompany());
    component.stateService.setEffectiveRole(CustomerRole.manufacturer);
    fixture.detectChanges();
  });

  afterEach(() => {
    sessionStorage.clear();
    jest.useRealTimers();
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // TESTS THAT CHANGE WITH A NEW TAB
  it('should create 7 tabs when manufacturer role is selected', () => {
    component.stateService.setEffectiveRole(CustomerRole.manufacturer);
    component.createTabs();
    expect(component.reportTabs.length).toEqual(7);
  });

  it('should create 3 tabs when contractor role is selected', () => {
    component.stateService.setEffectiveRole(CustomerRole.contractor);
    component.createTabs();
    expect(component.reportTabs.length).toEqual(3);
  });

  it('should create 14 tabs when internal role is selected', () => {
    component.stateService.setEffectiveRole(CustomerRole.internal);
    component.createTabs();
    expect(component.reportTabs.length).toEqual(14);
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

  it('should show an error in createTabs if role is not manufacturer or contractor', () => {
    component.stateService.setEffectiveRole(CustomerRole.distributor);
    component.createTabs();

    expect(component.showError).toEqual(true);
  });

  it('should trigger onResize method when window is resized', () => {
    const spy = jest.spyOn(component, 'onResize');
    window.dispatchEvent(new Event('resize'));
    expect(spy).toHaveBeenCalled();
  });

  it('should set reportLayoutType when calling handleWindowResize', () => {
    const newLayoutType = models.LayoutType.MobilePortrait;
    jest.spyOn(component, 'getReportLayoutType').mockReturnValue(newLayoutType);
    component.handleWindowResize();
    expect(component.reportLayoutType).toEqual(newLayoutType);
  });

  it('should not call displayReport when calling handleWindowResize with the same LayoutType', () => {
    const newLayoutType = models.LayoutType.Master;
    jest.spyOn(component, 'getReportLayoutType').mockReturnValue(newLayoutType);
    const spy = jest.spyOn(component, 'displayReport');
    component.handleWindowResize();
    expect(spy).not.toHaveBeenCalled();
  });

  it('should call embedPowerBIReportChild when calling displayReport as an external user with child companies', () => {
    component.user = MockFactory.getMockUserManufacturer();
    const state = TestBed.inject(StateService);
    state.setEffectiveChildCustomer({
      name: 'test',
      id: 999,
      role: CustomerRole.manufacturer,
    });
    state.setEffectiveParentCustomer({
      name: 'testchild',
      id: 888,
      role: CustomerRole.manufacturer,
    });

    component.activeTab.report = null;
    const spy = jest.spyOn(component, 'embedPowerBIReportChild');
    component.displayReport();
    expect(spy).toHaveBeenCalled();
  });

  it('should call embedPowerBIReportInternal when calling displayReport as an internal user', () => {
    component.user = MockFactory.getMockUserInternal();
    component.addElementsToTabs();
    component.stateService.setEffectiveRole(CustomerRole.internal);

    component.activeTab.report = null;
    const spy = jest.spyOn(component, 'embedPowerBIReportInternal');
    component.displayReport();
    expect(spy).toHaveBeenCalled();
  });

  it('should call embedPowerBIReport when calling displayReport as an external user with no child companies', () => {
    component.user = MockFactory.getMockUserManufacturer();
    component.addElementsToTabs();
    const state = TestBed.inject(StateService);
    state.setEffectiveChildCustomer(MockFactory.getParentCompany());
    state.setEffectiveParentCustomer(MockFactory.getParentCompany());
    component.activeTab.report = null;
    const spy = jest.spyOn(component, 'embedPowerBIReport');
    component.displayReport();
    expect(spy).toHaveBeenCalled();
  });

  it('should not call embedPowerBIReport when calling displayReport on a disabled tab', () => {
    component.user = MockFactory.getMockUserManufacturer();
    const state = TestBed.inject(StateService);
    state.setEffectiveChildCustomer({
      name: 'test',
      id: 999,
      role: CustomerRole.manufacturer,
    });
    state.setEffectiveParentCustomer({
      name: 'test',
      id: 999,
      role: CustomerRole.manufacturer,
    });

    component.user.customerFeatureType = CustomerFeatureType.basic;
    component.createTabs();
    component.routeChange('quotes');
    component.activeTab.report = null;
    const spy = jest.spyOn(component, 'embedPowerBIReport');
    component.displayReport();
    expect(spy).not.toHaveBeenCalledWith('id', dummyElement);
  });

  it('should the callback function when calling displayReport with a callback function', async () => {
    const test = {
      callback: () => {},
    };

    const spy = jest.spyOn(test, 'callback');
    component.displayReport(test.callback);
    expect(spy).toHaveBeenCalled();
  });

  it('should call logService.writeLine when calling setTokenExpirationListener', async () => {
    const spy = jest.spyOn(component.logService, 'writeLine');
    component.embedToken = {
      token: 'token',
      expiration: new Date().toString(),
    };
    component.setTokenExpirationListener();
    expect(spy).toHaveBeenCalled();
  });

  it('should call displayReport when calling setTokenExpirationListener after expiration', async () => {
    const spy = jest.spyOn(component, 'displayReport');
    const state = TestBed.inject(StateService);
    state.setCurrentUser(MockFactory.getMockUserInternal());
    component.embedToken = {
      token: 'token',
      expiration: new Date().toString(),
    };
    component.setTokenExpirationListener(10);
    expect(spy).toHaveBeenCalled();
  });

  it('should assign an element to every tab when calling addElementsToTabs', async () => {
    component.addElementsToTabs();

    for (const tab of component.reportTabs) {
      expect(tab.element).not.toBeNull();
    }
  });

  it('should call displayReport in routeChange if a tab is being navigated to for the first time', async () => {
    const spy = jest.spyOn(component, 'displayReport');
    component.routeChange('quotes');
    expect(spy).toHaveBeenCalled();
  });

  it('should not call displayReport in routeChange if a tab is not being navigated to for the first time', async () => {
    component.routeChange('quotes');
    const spy = jest.spyOn(component, 'displayReport');
    component.routeChange('quotes');
    expect(spy).not.toHaveBeenCalled();
  });

  it('should call requestPremium in sendMarketingEmail', () => {
    const spy = jest.spyOn(component.internalNotificationService, 'sendRequestPremium').mockReturnValue(of(''));
    component.sendMarketingEmail('test');
    expect(spy).toHaveBeenCalledWith('test');
  });

  it('should navigate to the error page if requestPremium fails', () => {
    jest
      .spyOn(component.internalNotificationService, 'sendRequestPremium')
      .mockReturnValue(throwError({ status: 500 }));
    const spy = jest.spyOn(component.errorService, 'navigateToErrorPage');
    component.sendMarketingEmail('test');
    expect(spy).toHaveBeenCalled();
  });
});
