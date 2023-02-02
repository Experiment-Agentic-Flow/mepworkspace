import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { BsModalRef } from 'ngx-bootstrap/modal';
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
      providers: [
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
      trigger: AlertTrigger.COUNT,
      count: 10,
      monitor: AlertMonitor.ADCLICKS,
      ads: ['anad'],
      companies: [],
      commodities: [],
      regionalFilters: [],
      notificationEndDate: new Date(2025, 5, 17).toISOString(),
      dataStartDate: new Date(2020, 2, 3).toISOString(),
      dataEndDate: new Date(2022, 4, 15).toISOString(),
      emailSharing: null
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

  it('should call initReportsExternal from ngOnChanges', () => {
    const spy = spyOn(component, 'initReportsExternal');
    component.ngOnChanges({
      alert: {
        currentValue: component.alert,
        isFirstChange: () => true,
        firstChange: true,
        previousValue: null
      }
    });
    expect(spy).toHaveBeenCalled();
  });

  it('should create the email list in ngOnChanges', () => {
    component.alert.emailSharing = [{
      email: 'test1@test.com',
      alertSharingGuid: 'guid',
      isDeleted: false,
      sendWelcomeNotification: false
    },
    {
      email: 'test2@test.com',
      alertSharingGuid: 'guid',
      isDeleted: false,
      sendWelcomeNotification: false
    },
    {
      email: 'test2@test.com',
      alertSharingGuid: 'guid',
      isDeleted: true,
      sendWelcomeNotification: false
    }];
    component.ngOnChanges({
      alert: {
        currentValue: component.alert,
        isFirstChange: () => true,
        firstChange: true,
        previousValue: null
      }
    });
    expect(component.emails.length).toEqual(2);
  });

  it('should reset powerBI embed from ngOnChanges after first change', () => {
    const spy = spyOn(component.reportService, 'resetHtmlElement');
    component.ngOnChanges({
      alert: {
        currentValue: component.alert,
        isFirstChange: () => false,
        firstChange: false,
        previousValue: null
      }
    });
    expect(spy).toHaveBeenCalled();
  });

  it('should return true from isAdType if monitor is Ad Impressions', () => {
    expect(component.isAdType(AlertMonitor.ADIMPRESSIONS)).toEqual(true);
  });

  it('should return frequency from triggerType when they trigger is daily', () => {
    component.alert.trigger = AlertTrigger.DAILY;
    expect(component.triggerType).toEqual('frequency');
  });

  it('should return count from triggerType when they trigger is count', () => {
    component.alert.trigger = AlertTrigger.COUNT;
    expect(component.triggerType).toEqual('count');
  });

  it('should return null from triggerType when they trigger is invalid', () => {
    component.alert.trigger = 20;
    expect(component.triggerType).toBeNull();
  });

  it('should return 10 Impressions from trigger for an alert monitor of AdImpressions and trigger of count', () => {
    component.alert.trigger = AlertTrigger.COUNT;
    component.alert.monitor = AlertMonitor.ADIMPRESSIONS;
    component.alert.count = 10;
    expect(component.trigger).toEqual('10 Impressions');
  });

  it('should return Daily from trigger for a trigger of Daily', () => {
    component.alert.trigger = AlertTrigger.DAILY;
    expect(component.trigger).toEqual('Daily');
  });

  it('should return Weekly from trigger for a trigger of Weekly', () => {
    component.alert.trigger = AlertTrigger.WEEKLY;
    expect(component.trigger).toEqual('Weekly');
  });

  it('should return Monthly from trigger for a trigger of Monthly', () => {
    component.alert.trigger = AlertTrigger.MONTHLY;
    expect(component.trigger).toEqual('Monthly');
  });

  it('should return null from trigger for an invalid AlertTrigger', () => {
    component.alert.trigger = 20;
    expect(component.trigger).toBeNull();
  });

  it('should return Ad Impressions for a monitor of AdImpressions', () => {
    component.alert.monitor = AlertMonitor.ADIMPRESSIONS;
    expect(component.monitor).toEqual('Ad Impressions');
  });

  it('should return Item Searches for a monitor of ItemSearches', () => {
    component.alert.monitor = AlertMonitor.SEARCH;
    expect(component.monitor).toEqual('Item Searches');
  });

  it('should return Model Downloads for a monitor of ModelDownloads', () => {
    component.alert.monitor = AlertMonitor.MODELDOWNLOADS;
    expect(component.monitor).toEqual('Model Downloads');
  });

  it('should return Product Downloads for a monitor of ProductDownloads', () => {
    component.alert.monitor = AlertMonitor.PRODUCTDOWNLOADS;
    expect(component.monitor).toEqual('Product Downloads');
  });

  it('should return null from monior for an invalid monitor', () => {
    component.alert.monitor = 20;
    expect(component.monitor).toBeNull();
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
    component.alert.monitor = AlertMonitor.ADIMPRESSIONS;
    expect(component.reportLink).toEqual('/reports/ads');
  });

  it('should return /reports/itemSearch for reportLink if monitor is search', () => {
    component.alert.monitor = AlertMonitor.SEARCH;
    expect(component.reportLink).toEqual('/reports/itemSearch');
  });

  it('should return /reports for reportLink if monitor is not for ads', () => {
    component.alert.monitor = AlertMonitor.PRODUCTDOWNLOADS;
    expect(component.reportLink).toEqual('/reports');
  });

  it('should create a list of catalog numbers in formatRegionsAndCatalogs', () => {
    component.catalogKeys = [];
    component.regions = [];
    component.regionsAll = [];
    component.alert.commodities = [
      {
        name: 'First',
        catalogKeys: ['a1', 'a2', 'a3']
      },
      {
        name: 'Second',
        catalogKeys: ['b1', 'b2', 'b3']
      }
    ];
    component.formatEmailRegionsAndCatalogs();
    expect(component.catalogKeys.length).toEqual(6);
  });

  it('should create a list of regions in formatRegionsAndCatalogs', () => {
    component.catalogKeys = [];
    component.regions = [];
    component.regionsAll = [];
    component.regionFilters = [
      {stateCode: 'OH', stateName: 'Ohio', counties: [
        {countyId: 1, countyName: 'Athens', stateName: 'Ohio', stateCode: 'OH'},
        {countyId: 2, countyName: 'Portage', stateName: 'Ohio', stateCode: 'OH'},
      ]},
      {stateCode: 'MI', stateName: 'Michigan', counties: [
        {countyId: 3, countyName: 'Clark', stateName: 'Michigan', stateCode: 'MI'},
        {countyId: 4, countyName: 'Bay', stateName: 'Michigan', stateCode: 'MI'},
        {countyId: 5, countyName: 'Clare', stateName: 'Michigan', stateCode: 'MI'},
        {countyId: 6, countyName: 'Delta', stateName: 'Michigan', stateCode: 'MI'}
      ]}
    ];
    component.alert.regionalFilters = [
      {state: 'OH', counties: [1, 2]},
      {state: 'MI', counties:[3, 6, 5]}
    ];
    component.formatEmailRegionsAndCatalogs();
    expect(component.regionsAll.length).toEqual(1);
    expect(component.regions.length).toEqual(3);
  });

  it('should create a list of regions selected all in formatRegionsAndCatalogs', () => {
    component.catalogKeys = [];
    component.regions = [];
    component.regionsAll = [];
    component.regionFilters = [
      {stateCode: 'OH', stateName: 'Ohio', counties: [
        {countyId: 1, countyName: 'Athens', stateName: 'Ohio', stateCode: 'OH'},
        {countyId: 2, countyName: 'Portage', stateName: 'Ohio', stateCode: 'OH'},
      ]},
      {stateCode: 'MI', stateName: 'Michigan', counties: [
        {countyId: 3, countyName: 'Clark', stateName: 'Michigan', stateCode: 'MI'},
        {countyId: 4, countyName: 'Bay', stateName: 'Michigan', stateCode: 'MI'},
        {countyId: 5, countyName: 'Clare', stateName: 'Michigan', stateCode: 'MI'},
        {countyId: 6, countyName: 'Delta', stateName: 'Michigan', stateCode: 'MI'}
      ]}
    ];
    component.alert.regionalFilters = [
      {state: 'OH', counties: [1, 2]},
      {state: 'MI', counties:[4, 3, 6, 5]}
    ];
    component.formatEmailRegionsAndCatalogs();
    expect(component.regionsAll.length).toEqual(2);
  });

  it('should call embedReport() when calling initReportsExternal()', ()=> {
    const spy = spyOn(component, 'embedReport',);
    const state = TestBed.inject(StateService);
    state.setCurrentUser(MockFactory.getMockUserManufacturer());
    state.setEffectiveRole(CustomerRole.manufacturer);
    state.setEffectiveParentCustomer({
      name: 'test',
      id: 999,
      role: CustomerRole.manufacturer
    });
    state.setEffectiveChildCustomer({
      name: 'test',
      id: 999,
      role: CustomerRole.manufacturer
    });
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
    component.setTokenExpirationListener(token, null, 10);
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

  it('should emit a closeEvent when calling closeAlert()', () => {
    const spy = spyOn(component.closeEvent, 'emit');
    component.closeAlert();
    expect(spy).toHaveBeenCalled();
  });
});
