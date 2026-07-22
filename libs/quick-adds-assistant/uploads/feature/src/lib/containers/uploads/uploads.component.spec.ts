import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadsComponent } from './uploads.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { QuickAddsAssistantUploadsFacade, UploadsService } from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { UploadTypesTab } from '@hcworkspace/quick-adds-assistant/uploads/model';

describe('UploadsComponent', () => {
  let component: UploadsComponent;
  let fixture: ComponentFixture<UploadsComponent>;
  let storeStub: Partial<jest.Mocked<Store<any>>>;
  let uploadsFacade: any;
  let uploadsService: any;

  beforeEach(async () => {
    uploadsFacade = {
      reloadFileUploadsGrid: jest.fn(),
      reloadResultUploadsGrid: jest.fn(),
      clearFileUploaded: jest.fn(),
      generateAnalyticsReport: jest.fn(),
      clearSelectedResultUploads: jest.fn(),
      clearAnalyticsReportDownloadUrl: jest.fn(),
    };

    uploadsService = {
      downloadFile: jest.fn(),
    };

    storeStub = {
      select: jest.fn().mockReturnValue(of(true)),
    };

    await TestBed.configureTestingModule({
      declarations: [UploadsComponent],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: QuickAddsAssistantUploadsFacade, useValue: uploadsFacade },
        { provide: UploadsService, useValue: uploadsService },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(UploadsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set loading true and allowMultiple false when selectedTabIndex changes to Uploads', () => {
    component.selectedTabIndex = UploadTypesTab.Uploads;
    component.previousTabIndex = UploadTypesTab.Reports;
    component.loading = false;
    component.allowMultiple = true;
    component.onTabSelect();
    expect(component.loading).toBe(true);
    expect(component.allowMultiple).toBe(false);
    expect(component.previousTabIndex).toBe(UploadTypesTab.Uploads);
  });

  it('should set loading true and allowMultiple true when selectedTabIndex changes to Reports', () => {
    component.selectedTabIndex = UploadTypesTab.Reports;
    component.previousTabIndex = UploadTypesTab.Uploads;
    component.loading = false;
    component.allowMultiple = false;
    component.onTabSelect();
    expect(component.loading).toBe(true);
    expect(component.allowMultiple).toBe(true);
    expect(component.previousTabIndex).toBe(UploadTypesTab.Reports);
  });

  it('should not set loading or allowMultiple if tab is selected again', () => {
    component.selectedTabIndex = UploadTypesTab.Uploads;
    component.previousTabIndex = UploadTypesTab.Uploads;
    component.loading = false;
    component.allowMultiple = false;
    component.onTabSelect();
    expect(component.loading).toBe(false);
    expect(component.allowMultiple).toBe(false);
    expect(component.previousTabIndex).toBe(UploadTypesTab.Uploads);
  });

  it('should call reloadFileUploadsGrid when selectedTabIndex is Uploads', () => {
    component.selectedTabIndex = UploadTypesTab.Uploads;
    component.reloadUploads();
    expect(uploadsFacade.reloadFileUploadsGrid).toHaveBeenCalled();
    expect(uploadsFacade.reloadResultUploadsGrid).not.toHaveBeenCalled();
  });

  it('should call reloadResultUploadsGrid when selectedTabIndex is Reports', () => {
    component.selectedTabIndex = UploadTypesTab.Reports;
    jest.clearAllMocks();
    component.reloadUploads();
    expect(uploadsFacade.reloadResultUploadsGrid).toHaveBeenCalled();
    expect(uploadsFacade.reloadFileUploadsGrid).not.toHaveBeenCalled();
  });

  it('showToastNotificationChange should update showToastNotification to false', () => {
    component.showToastNotification = true;
    component.showToastNotificationChange(false);
    expect(component.showToastNotification).toBe(false);
  });

  it('setTotalResultCount should set totalResultCount', () => {
    const totalResultCount = 22;
    component.setTotalResultCount(totalResultCount);
    expect(component.totalResultCount).toBe(totalResultCount);
  });

  it('should set analyticsGeneratingInProgress and show toast when generating analytics', () => {
    const store = TestBed.inject(Store);
    const selectSpy = jest.spyOn(store, 'select').mockReturnValueOnce(of(true));
    const toastConfigSpy = jest
      .spyOn(component['toastControlService'], 'getInfoToastConfig')
      .mockReturnValue({} as any);
    component['subscribeToGenerateAnalyticsInProgress']();
    expect(component.analyticsGeneratingInProgress).toBe(true);
    expect(component.showToastNotification).toBe(true);
    expect(toastConfigSpy).toHaveBeenCalled();
    selectSpy.mockRestore();
  });

  it('should handle analyticsDownloadUrl and call downloadFile, clearSelectedResultUploads, clearAnalyticsReportDownloadUrl', () => {
    const store = TestBed.inject(Store);
    const selectSpy = jest.spyOn(store, 'select').mockReturnValueOnce(of('http://test.com/report.xlsx'));
    const toastConfigSpy = jest
      .spyOn(component['toastControlService'], 'getSuccessToastConfig')
      .mockReturnValue({} as any);
    const downloadFileSpy = jest.spyOn(component['uploadsService'], 'downloadFile').mockImplementation();
    const clearSelectedResultUploadsSpy = jest
      .spyOn(component['uploadsFacade'], 'clearSelectedResultUploads')
      .mockImplementation();
    const clearAnalyticsReportDownloadUrlSpy = jest
      .spyOn(component['uploadsFacade'], 'clearAnalyticsReportDownloadUrl')
      .mockImplementation();
    component['subscribeToAnalyticsDownloadUrl']();
    expect(component.showToastNotification).toBe(true);
    expect(toastConfigSpy).toHaveBeenCalled();
    expect(downloadFileSpy).toHaveBeenCalledWith('http://test.com/report.xlsx');
    expect(clearSelectedResultUploadsSpy).toHaveBeenCalled();
    expect(clearAnalyticsReportDownloadUrlSpy).toHaveBeenCalled();
    selectSpy.mockRestore();
  });

  it('should call uploadsFacade.generateAnalyticsReport with resultUploadIds', () => {
    component.resultUploadIds = ['id1', 'id2'];
    const spy = jest.spyOn(uploadsFacade, 'generateAnalyticsReport');
    component.generateAnalytics();
    expect(spy).toHaveBeenCalledWith(['id1', 'id2']);
  });
});
