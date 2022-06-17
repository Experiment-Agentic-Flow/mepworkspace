import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { MockFactory } from '../../../../testing/mock-factory';
import { MockModalService } from '../../../../testing/mocks/mock-modal.service';
import { MockReportsService } from '../../../../testing/mocks/mock-reports.service';
import { MockStateService } from '../../../../testing/mocks/mock-state.service';
import { MockUserService } from '../../../../testing/mocks/mock-user.service';
import { AlertMonitor } from '../../../models/alert-monitor';
import { AlertTrigger } from '../../../models/alert-trigger';
import { CustomerRole } from '../../../models/customer-role';
import { EmbedTokenViewModel } from '../../../models/embed-token-view-model';
import { ReportsTabbedComponent } from '../../../reports/components/reports-tabbed/reports-tabbed.component';
import { ModalService } from '../../../services/modal.service';
import { ReportsService } from '../../../services/reports.service';
import { StateService } from '../../../services/state.service';
import { UserService } from '../../../services/user.service';

import { AlertsReportComponent } from './alerts-report.component';
import { ConfirmDeleteComponent } from './confirm-delete/confirm-delete.component';

describe('AlertsReportComponent', () => {
  let component: AlertsReportComponent;
  let fixture: ComponentFixture<AlertsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlertsReportComponent ],
      providers: [BsModalService,
        { provide: ModalService, useClass: MockModalService },
        { provide: UserService, useClass: MockUserService },
        { provide: StateService, useClass: MockStateService },
        { provide: ReportsService, useClass: MockReportsService },],
      imports: [HttpClientModule, RouterTestingModule.withRoutes([
        {path: 'quotes', component: ReportsTabbedComponent}
      ])]
    })
    .compileComponents();
  });

  beforeEach(() => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date());
    fixture = TestBed.createComponent(AlertsReportComponent);
    component = fixture.componentInstance;
    component.stateService.setEffectiveRole(CustomerRole.manufacturer);
    component.alert =  {
      alertDefinitionId: 'alert1',
      name: 'abra',
      trigger: AlertTrigger.count,
      count: 10,
      monitor: AlertMonitor.adClick,
      ads: ['anad'],
      notificationEndDate: '2025/05/17',
      dataStartDate: '2020/2/03',
      dataEndDate: '2022/04/15',
      isNotifiedByEmail: true
    };
    fixture.detectChanges();
  });

  afterEach(() => {
    jasmine.clock().uninstall();
    //fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return frequency from triggerType when they trigger is daily', () => {
    component.alert.trigger = AlertTrigger.daily;
    expect(component.triggerType).toEqual('frequency');
  });

  it('should return Multiple Ads Selected from dataFilter if ads array has multiple', () =>{
    component.alert.ads = ['ad1', 'ad2'];
    expect(component.dataFilter).toEqual('Multiple Ads Selected');
  });

  it('should return No Ads Selected from dataFilter if ads array has multiple', () =>{
    component.alert.ads = [];
    expect(component.dataFilter).toEqual('No Ads Selected');
  });

  it('should return /reports/ads for reportLink if monitor is adImpressions', () => {
    component.alert.monitor = AlertMonitor.adImpressions;
    expect(component.reportLink).toEqual('/reports/ads');
  });

  it('should return /reports for reportLink if monitor is not for ads', () => {
    component.alert.monitor = AlertMonitor.productDownloads;
    expect(component.reportLink).toEqual('/reports');
  });


  it('should call embedReport() when calling initReportsExternal()', ()=> {
    const spy = spyOn(component, 'embedReport',);
    const state = TestBed.inject(StateService);
    state.setCurrentUser(MockFactory.getMockUserManufacturer());
    state.setEffectiveRole(CustomerRole.manufacturer);
    state.setEffectiveParentCustomerId('999');
    state.setEffectiveChildCustomerId('999');
    component.initReportsExternal();
    expect(spy).toHaveBeenCalled();
  });

  it('should call logService.writeLine when calling setTokenExpirationListener', async () => {
    const spy = spyOn(component.logService, 'writeLine');
    component.setTokenExpirationListener(new EmbedTokenViewModel(), 'id', null);
    expect(spy).toHaveBeenCalled();
  });

  it('should call initReportsExternal when calling setTokenExpirationListener after expiration', async () => {
    const spy = spyOn(component, 'initReportsExternal');
    const state = TestBed.inject(StateService);
    state.setCurrentUser(MockFactory.getMockUserManufacturer());
    const token: EmbedTokenViewModel = {
      token: 'token',
      expiration: (new Date()).toString()
    };
    component.setTokenExpirationListener(token, 'id', null, 10);
    expect(spy).toHaveBeenCalled();
  });

  it('should show a modal window when deleteAlert() is called', () => {
    const mockModalService = TestBed.inject(ModalService);
    const modal = TestBed.createComponent(ConfirmDeleteComponent);
    const mockModalRef = {
      content: modal.componentInstance
    } as BsModalRef;

    const spy = spyOn(mockModalService, 'show').and.returnValue(mockModalRef);
    component.deleteAlert();
    expect(spy).toHaveBeenCalled();
  });

  it('should close the modal window when the closeEvent is emitted', () => {
    const mockModalService = TestBed.inject(ModalService);
    const modal = TestBed.createComponent(ConfirmDeleteComponent);
    const mockModalRef = {
      content: modal.componentInstance
    } as BsModalRef;

    spyOn(mockModalService, 'show').and.returnValue(mockModalRef);
    const spy = spyOn(mockModalService, 'hide');
    component.deleteAlert();
    mockModalRef.content.close();
    expect(spy).toHaveBeenCalled();
  });

  it('should emit a deleteEvent when the closeEvent is emitted', () => {
    const mockModalService = TestBed.inject(ModalService);
    const modal = TestBed.createComponent(ConfirmDeleteComponent);
    const mockModalRef = {
      content: modal.componentInstance
    } as BsModalRef;

    spyOn(mockModalService, 'show').and.returnValue(mockModalRef);
    const spy = spyOn(component.deleteEvent, 'emit');
    component.deleteAlert();
    mockModalRef.content.confirm();
    expect(spy).toHaveBeenCalled();
  });

  it('should emit an editEvent when calling editAlert()', () => {
    const spy = spyOn(component.editEvent, 'emit');
    component.editAlert();
    expect(spy).toHaveBeenCalled();
  });
});
