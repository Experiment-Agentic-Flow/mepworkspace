import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockFactory } from '../../testing/mock-factory';
import { MockCustomerService } from '../../testing/mocks/mock-customer.service';
import { MockErrorService } from '../../testing/mocks/mock-error.service';
import { MockEmbedConfiguration } from '../../testing/mocks/mock-embed-configuration';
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
import { ErrorComponent } from '../shared/error/error.component';
import { RouterTestingModule } from '@angular/router/testing';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { InternalNotificationService } from '../services/internal-notification.service';
import { MockInternalNotificationService } from '../../testing/mocks/mock-internal-notification.service';
import { ReportsBaseComponent } from './reports-base.component';
import { of, throwError } from 'rxjs';
import { models } from 'powerbi-client';
import { EmbedReportViewModel } from '../models/embed-report-view-model';

describe('ReportsBaseComponent', () => {
  let component: ReportsBaseComponent;
  let fixture: ComponentFixture<ReportsBaseComponent>;
  const dummyElement = document.createElement('div');
  const mockReportEmbed = new MockEmbedConfiguration() as EmbedReportViewModel;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReportsBaseComponent],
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
          { path: 'dummy', component: ReportsBaseComponent },
          { path: 'quotes', component: ReportsBaseComponent },
        ]),
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date());
    fixture = TestBed.createComponent(ReportsBaseComponent);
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

  it('should return true with an internal role when calling isInternalRoleSelected', () => {
    const mock = TestBed.inject(StateService);
    mock.setEffectiveParentCustomer({
      id: 999,
      name: 'internaltest',
      role: CustomerRole.internal,
    });
    expect(component.isInternalRoleSelected).toEqual(true);
  });

  it('should return false with an external role when calling isInternalRoleSelected', () => {
    const mock = TestBed.inject(StateService);

    mock.setEffectiveParentCustomer({
      id: 999,
      name: 'test',
      role: CustomerRole.manufacturer,
    });

    expect(component.isInternalRoleSelected).toEqual(false);
  });

  it('should return the embedReport when calling embedPowerBIReport', () => {
    const spy = jest.spyOn(component.reportsService, 'getEmbedReport').mockReturnValue(of(mockReportEmbed));
    component.embedPowerBIReport('id', dummyElement);
    expect(component.embedToken).toEqual(mockReportEmbed.embedToken);
  });

  it('should return the embedReport when calling embedPowerBIReportInternal', () => {
    const state = TestBed.inject(StateService);
    state.setEffectiveParentCustomer({
      id: 999,
      name: 'internaltest',
      role: CustomerRole.internal,
    });

    const spy = jest.spyOn(component.reportsService, 'getInternalEmbedReport').mockReturnValue(of(mockReportEmbed));
    component.embedPowerBIReportInternal('id', dummyElement);
    expect(component.embedToken).toEqual(mockReportEmbed.embedToken);
  });

  it('should return the embedReport when calling embedPowerBIReportChild', () => {
    const spy = jest.spyOn(component.reportsService, 'getChildEmbedReport').mockReturnValue(of(mockReportEmbed));
    component.embedPowerBIReportChild('id', dummyElement);
    expect(component.embedToken).toEqual(mockReportEmbed.embedToken);
  });

  it('should show an error when calling embedPowerBIReportInternal and receiving an error from the report service', () => {
    const state = TestBed.inject(StateService);
    state.setEffectiveChildCustomer(MockFactory.getChildCompany());
    state.setEffectiveParentCustomer(MockFactory.getParentCompany());
    state.setEffectiveRole(CustomerRole.manufacturer);

    const spy = jest
      .spyOn(component.reportsService, 'getInternalEmbedReport')
      .mockReturnValue(throwError({ status: 404 }));
    component.embedPowerBIReportInternal('id', dummyElement);
    expect(component.showError).toEqual(true);
  });

  it('should show an error when calling embedPowerBIReport and receiving an error from the report service', () => {
    const spy = jest.spyOn(component.reportsService, 'getEmbedReport').mockReturnValue(throwError({ status: 404 }));
    component.embedPowerBIReport('id', dummyElement);
    expect(component.showError).toEqual(true);
  });

  it('should show an error when calling embedPowerBIReportChild and receiving an error from the report service', () => {
    const state = TestBed.inject(StateService);
    state.setEffectiveChildCustomer(MockFactory.getChildCompany());
    state.setEffectiveParentCustomer(MockFactory.getParentCompany());
    const spy = jest
      .spyOn(component.reportsService, 'getChildEmbedReport')
      .mockReturnValue(throwError({ status: 404 }));
    component.embedPowerBIReportChild('id', dummyElement);
    expect(component.showError).toEqual(true);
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
});
