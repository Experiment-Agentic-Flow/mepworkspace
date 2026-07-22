import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, of, Subject, take } from 'rxjs';
import { DownloadsPopupComponent } from './downloads-popup.component';
import { DownloadFilesService } from '../../services/download-files/download-files.service';
import { PopupControlService } from '../../services/popup/popup-control.service';
import {
  ActionType,
  DownloadFilesData,
  DownloadHistory,
  DownloadScreenType,
  DownloadsPopupContentType,
  MOCK_HISTORY_ITEMS,
  Paginated,
  PopupType,
  ProductDetailsFile,
} from '@hcworkspace/vendorweb3d/shared/model';
import { BasePopupComponent } from '../base-popup/base-popup.component';
import { DownloadsFilesComponent } from './downloads-files/downloads-files.component';
import { DownloadsPopupActionsComponent } from './downloads-popup-actions/downloads-popup-actions.component';
import { DownloadsPopupTitleComponent } from './downloads-popup-title/downloads-popup-title.component';
import { DxButtonModule, DxDataGridModule, DxPopupModule, DxTabsModule, DxToastModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ToastControlService } from '../../services/toast-control/toast-control.service';
import { Store } from '@ngrx/store';
import {
  DownloadService,
  Vendorweb3dDownloadFilesFacade,
  Vendorweb3dFittingIssuesFacade,
} from '@hcworkspace/vendorweb3d/shared/data-access';
import { ItemClickEvent } from 'devextreme/ui/tab_panel';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';

describe('DownloadsPopupComponent', () => {
  let component: DownloadsPopupComponent;
  let fixture: ComponentFixture<DownloadsPopupComponent>;
  let popupControlService: PopupControlService;
  let downloadFilesFacade: Vendorweb3dDownloadFilesFacade;
  let fittingIssuesFacade: Vendorweb3dFittingIssuesFacade;
  let downloadsListSubject: BehaviorSubject<ProductDetailsFile[]>;
  let showPopupSubject: BehaviorSubject<boolean>;
  let downloadCSVSubject: BehaviorSubject<string>;
  let downloadCSVFailureSubject = new Subject<void>();
  let downloadHistoryListSubject: BehaviorSubject<Paginated<DownloadHistory>>;
  let downloadFilesService: DownloadFilesService;
  let toastControlService: ToastControlService;
  let storeStub: Partial<jest.Mocked<Store>>;
  let isBasicTreeStructure$: BehaviorSubject<boolean>;

  beforeEach(async () => {
    downloadsListSubject = new BehaviorSubject<ProductDetailsFile[]>([]);
    downloadHistoryListSubject = new BehaviorSubject<Paginated<DownloadHistory>>(null);
    downloadCSVSubject = new BehaviorSubject<string>('');
    showPopupSubject = new BehaviorSubject<boolean>(false);
    isBasicTreeStructure$ = new BehaviorSubject<boolean>(false);

    const popupControlServiceMock = {
      hideRoutePopup: new BehaviorSubject<boolean>(false),
      switchPopup: jest.fn(),
      showDownloadsPopup: showPopupSubject.asObservable(),
    };

    const mockFileDownloadService = {
      downloading: of({ screen: '', isDownloading: false }),
      downloadFilesInit: new Subject<{ initDownload: boolean; screenType: DownloadScreenType }>(),
      initDownloadFiles: jest.fn(),
      isDownloadInProgress: jest.fn(),
      checkDownloadingProgress: jest.fn(),
      resetObservables: jest.fn(),
      downloadFilesSuccess: new Subject<DownloadFilesData>(),
      downloadFilesFailed: new Subject<DownloadFilesData>(),
      browserNotSupportError: new Subject<DownloadScreenType>(),
      openHistoryTab: new Subject<boolean>(),
      cancelDownload: jest.fn(),
      clearFilesSelection: new BehaviorSubject<boolean>(false),
      saveCSV: jest.fn(),
    };

    const searchFacadeStub = {
      toggleTreeViewBasicStructure$: isBasicTreeStructure$.asObservable(),
    };

    const mockToastControlService = {
      getSuccessToastConfig: jest.fn().mockReturnValue({}),
      getFailedToastConfig: jest.fn().mockReturnValue({}),
      getBrowserNotSupportToastConfig: jest.fn().mockReturnValue({}),
    };

    const downloadFilesFacadeStub = {
      downloadsList$: new BehaviorSubject({ items: [] }),
      downloadCSV$: downloadCSVSubject.asObservable(),
      downloadCSVFailure$: downloadCSVFailureSubject.asObservable(),
      downloadHistoryList$: downloadHistoryListSubject.asObservable(),
      removeDownload: jest.fn(),
      clearDownloadsList: jest.fn(),
      addDownloads: jest.fn(),
      downloadCSV: jest.fn(),
      loadDownloadHistory: jest.fn(),
      clearDownloadCSV: jest.fn(),
      clearDownloadsHistory: jest.fn(),
      routePopupDoNotShow$: of(true),
    };

    const fittingIssuesFacadeStub = {
      reportFittingIssueProductInfo: jest.fn(),
    };

    storeStub = {
      select: jest.fn().mockReturnValue(of(true)),
    };

    await TestBed.configureTestingModule({
      declarations: [
        DownloadsPopupComponent,
        BasePopupComponent,
        DownloadsFilesComponent,
        DownloadsPopupActionsComponent,
        DownloadsPopupTitleComponent,
      ],
      imports: [DxPopupModule, DxButtonModule, DxDataGridModule, DxTabsModule, DxToastModule, HttpClientTestingModule],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: DownloadFilesService, useValue: mockFileDownloadService },
        { provide: Vendorweb3dDownloadFilesFacade, useFactory: () => downloadFilesFacadeStub },
        { provide: Vendorweb3dFittingIssuesFacade, useFactory: () => fittingIssuesFacadeStub },
        { provide: Vendorweb3dSearchFacade, useValue: searchFacadeStub },
        { provide: ToastControlService, useValue: mockToastControlService },
        { provide: Store, useFactory: () => storeStub },
        { provide: CONTENT_BASE_URI, useFactory: () => 'https://cloud.dev.api.trimblecloud.com' },
        DownloadService,
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadsPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    toastControlService = TestBed.inject(ToastControlService);
    downloadFilesFacade = TestBed.inject(Vendorweb3dDownloadFilesFacade);
    fittingIssuesFacade = TestBed.inject(Vendorweb3dFittingIssuesFacade);
    downloadFilesService = TestBed.inject(DownloadFilesService);
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('subscribeToToggleTreeViewBasicStructure - onInit', () => {
    it('should set isBasicTreeStructure=true when observable emits true', () => {
      isBasicTreeStructure$.next(true);
      component.ngOnInit();

      expect(component.isBasicTreeStructure).toBe(true);
    });

    it('should set isBasicTreeStructure=false when observable emits false', () => {
      isBasicTreeStructure$.next(false);
      component.ngOnInit();

      expect(component.isBasicTreeStructure).toBe(false);
    });
  });

  it('should return false when downloadsPopupContentType is not DownloadHistory and files is empty', () => {
    component.currentContentType = DownloadsPopupContentType.DownloadList;
    component.selectedFiles = [];
    component.downloadListFiles = [];

    expect(component.showActions).toBe(false);
  });

  it('should clear the downloads list via facade', () => {
    component.clearDownloads();
    expect(downloadFilesFacade.clearDownloadsList).toHaveBeenCalled();
  });

  it('should call removeDownload with the correct fileId', () => {
    const fileId = 'file123';

    component.deleteFile(fileId);

    expect(downloadFilesFacade.removeDownload).toHaveBeenCalledWith(fileId);
  });

  it('should handle popup hiding correctly', () => {
    component.closePopup();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.Downloads);
    expect(component.selectedTabIndex).toBe(0);
    expect(component.selectedFiles).toEqual([]);
    expect(component.currentContentType).toEqual(DownloadsPopupContentType.DownloadList);
    expect(component.isToastVisible).toBe(false);
  });

  it('should set selected files properly', () => {
    const mockFiles: ProductDetailsFile[] = [
      { id: '1', fileName: 'file1', fileType: '', image: '', applicationVersion: null },
      { id: '2', fileName: 'file2', fileType: '', image: '', applicationVersion: null },
    ];
    component.setSelectedFiles(mockFiles);
    expect(component.selectedFiles).toEqual(mockFiles);
  });

  it('should add files to download list', () => {
    const mockDownloadsList: Partial<{
      items: Partial<{
        fileType: string;
        fileName: string;
        id: string;
        productId: number;
        image: string;
        applicationVersion: any;
      }>[];
    }> = {
      items: [
        {
          fileType: 'itm',
          fileName: 'file1',
          id: '3itm',
          productId: 1,
          image: '',
          applicationVersion: null,
        },
      ],
    };
    (downloadFilesFacade.downloadsList$ as BehaviorSubject<any>).next(mockDownloadsList);

    component.historyFiles = [
      {
        id: '1itm',
        fileName: 'file1',
        fileType: '',
        applicationVersion: null,
        image: '',
        productId: 1,
        downloadedAt: '',
        isUpdateAvailable: true,
      },
      {
        id: '2itm',
        fileName: 'file2',
        fileType: '',
        applicationVersion: null,
        image: '',
        productId: 2,
        downloadedAt: '',
        isUpdateAvailable: true,
      },
    ];
    jest.spyOn(downloadFilesFacade, 'addDownloads').mockImplementation((filesToAdd) => {
      mockDownloadsList.items.push(...filesToAdd);

      (downloadFilesFacade.downloadsList$ as BehaviorSubject<any>).next(mockDownloadsList);
    });

    component.addFilesToDownloadList('1itm');
    expect(component.selectedFileId).toBe(null);
    expect(downloadFilesFacade.addDownloads).toHaveBeenCalledWith(
      [component.historyFiles[0]],
      DownloadScreenType.DownloadPopup
    );
    expect(toastControlService.getSuccessToastConfig).toHaveBeenCalledWith(
      ActionType.AddToDownload,
      1,
      '720px',
      true,
      1,
      2
    );
    expect(component.showToastNotification).toBe(true);
  });

  describe('tab switching', () => {
    it('should reset data when openDownloadList is called', () => {
      component.openDownloadList();

      expect(component.selectedTabIndex).toBe(0);
      expect(component.selectedFiles).toEqual([]);
      expect(component.isToastVisible).toBe(false);
    });

    it('should reset data when openDownloadHistory is called', () => {
      component.openDownloadHistory();

      expect(component.selectedTabIndex).toBe(1);
      expect(component.selectedFiles).toEqual([]);
      expect(component.isToastVisible).toBe(false);
    });

    it('should switch content type when tab is clicked', () => {
      const event = { itemIndex: 1 } as ItemClickEvent;
      component.onTabSelect(event);

      expect(component.currentContentType).toBe(DownloadsPopupContentType.DownloadHistory);

      component.onTabSelect({ itemIndex: 0 } as ItemClickEvent);
      expect(component.currentContentType).toBe(DownloadsPopupContentType.DownloadList);
    });

    it('should return true when downloadsPopupContentType is DownloadHistory and selectedFiles is not empty', () => {
      component.currentContentType = component.contentType.DownloadHistory;
      component.selectedFiles = [
        { id: 'file1', fileName: 'File 1', fileType: '', applicationVersion: null, image: '' },
        { id: 'file2', fileName: 'File 2', fileType: '', applicationVersion: null, image: '' },
      ];

      expect(component.showActions).toBe(true);
    });

    it('should return true when files is not empty', () => {
      component.currentContentType = component.contentType.DownloadList;
      component.selectedFiles = [];
      component.downloadListFiles = [
        { id: 'file1', fileName: 'File 1', fileType: '', applicationVersion: null, image: '' },
        { id: 'file2', fileName: 'File 2', fileType: '', applicationVersion: null, image: '' },
      ];

      expect(component.showActions).toBe(true);
    });

    it('should return false when downloadsPopupContentType is DownloadHistory and selectedFiles is empty', () => {
      component.currentContentType = component.contentType.DownloadHistory;
      component.selectedFiles = [];
      component.downloadListFiles = [];

      expect(component.showActions).toBe(false);
    });
  });

  it('should add selected files to download list and show toast when selectedFiles is not empty', () => {
    const mockFiles = [
      { id: 'file1', fileName: 'File 1', fileType: '', applicationVersion: null, image: '' },
      { id: 'file2', fileName: 'File 2', fileType: '', applicationVersion: null, image: '' },
    ];

    component.selectedFiles = mockFiles;

    const mockDownloadsList: Partial<{
      items: Partial<{
        fileType: string;
        fileName: string;
        id: string;
        productId: number;
        image: string;
        applicationVersion: any;
      }>[];
    }> = {
      items: [
        {
          fileType: 'itm',
          fileName: 'File 3',
          id: 'file3',
          productId: 1,
          image: '',
          applicationVersion: null,
        },
      ],
    };
    (downloadFilesFacade.downloadsList$ as BehaviorSubject<any>).next(mockDownloadsList);

    jest.spyOn(downloadFilesFacade, 'addDownloads').mockImplementation((filesToAdd) => {
      mockDownloadsList.items.push(...filesToAdd);

      (downloadFilesFacade.downloadsList$ as BehaviorSubject<any>).next(mockDownloadsList);
    });

    component.addSelectedFilesToDownloadList();

    expect(toastControlService.getSuccessToastConfig).toHaveBeenCalledWith(
      ActionType.AddToDownload,
      2,
      '720px',
      true,
      1,
      3
    );
    expect(component.addedFiles).toEqual(mockFiles);
    expect(component.toastFilesCount).toBe(mockFiles.length);
    expect(downloadFilesFacade.addDownloads).toHaveBeenCalledWith(mockFiles, DownloadScreenType.DownloadPopup);
    expect(component.selectedFiles).toEqual([]);
  });

  describe('initiate download', () => {
    it('should open DownloadInProgress popup if a download is already in progress', () => {
      (downloadFilesService.isDownloadInProgress as jest.Mock).mockReturnValue(true);
      const switchPopupSpy = jest.spyOn(popupControlService, 'switchPopup');

      component.initiateFileDownload('some-file-id');

      expect(downloadFilesService.isDownloadInProgress).toHaveBeenCalled();
      expect(switchPopupSpy).toHaveBeenCalledWith(true, PopupType.DownloadInProgress);
    });

    it('should initiate file download and trigger downloadFilesInit when hideRoutePopup is true', () => {
      const downloadFilesInitSpy = jest.spyOn(downloadFilesService.downloadFilesInit, 'next');

      popupControlService.hideRoutePopup.next(true);
      component.initiateFileDownload('1itm');

      expect(downloadFilesInitSpy).toHaveBeenCalledWith({
        initDownload: true,
        screenType: DownloadScreenType.DownloadPopup,
      });
      expect(component.selectedFileId).toBe('1itm');
    });

    it('should open the popup when hideRoutePopup is false', () => {
      const switchPopupSpy = jest.spyOn(popupControlService, 'switchPopup');
      popupControlService.hideRoutePopup.next(false);
      component.initiateFileDownload('test-file-id');

      expect(component.selectedFileId).toBe('test-file-id');
      expect(switchPopupSpy).toHaveBeenCalledWith(true, PopupType.RouteFolder, DownloadScreenType.DownloadPopup);
    });
  });

  describe('Download Notifications', () => {
    it('should handle download is successful', () => {
      component.ngOnInit();
      const downloadedIds = ['1', '2'];
      downloadFilesService.downloadFilesSuccess.next({
        screenType: DownloadScreenType.DownloadPopup,
        filesIds: downloadedIds,
      });
      downloadFilesService.openHistoryTab.next(true);
      expect(toastControlService.getSuccessToastConfig).toHaveBeenCalledWith(
        ActionType.Download,
        downloadedIds.length,
        '720px',
        true
      );
      expect(component.toastConfig).toEqual({});
      expect(component.showToastNotification).toBe(true);
    });

    it('should handle download failure', () => {
      component.ngOnInit();
      const failedProductIds = ['1', '2'];
      downloadFilesService.downloadFilesFailed.next({
        screenType: DownloadScreenType.DownloadPopup,
        filesIds: failedProductIds,
      });
      expect(toastControlService.getFailedToastConfig).toHaveBeenCalledWith(
        failedProductIds.length,
        undefined,
        '720px'
      );
      expect(component.toastConfig).toEqual({});
      expect(component.showToastNotification).toBe(true);
    });

    it('should display toast notification if downloadFilesFailed but no failed product IDs', () => {
      component.ngOnInit();
      downloadFilesService.downloadFilesFailed.next({ screenType: DownloadScreenType.DownloadPopup, filesIds: [] });
      expect(toastControlService.getFailedToastConfig).toHaveBeenCalledWith(0, undefined, '720px');
      expect(component.toastConfig).toEqual({});
      expect(component.showToastNotification).toBe(true);
    });

    it('should display toast notification if downloadFilesFailed with message', () => {
      component.ngOnInit();
      downloadFilesService.downloadFilesFailed.next({
        screenType: DownloadScreenType.DownloadPopup,
        message: 'Test message',
        filesIds: [],
      });
      expect(toastControlService.getFailedToastConfig).toHaveBeenCalledWith(0, 'Test message', '720px');
      expect(component.toastConfig).toEqual({});
      expect(component.showToastNotification).toBe(true);
    });

    it('should handle browser not supported error', () => {
      component.ngOnInit();
      downloadFilesService.browserNotSupportError.next(DownloadScreenType.DownloadPopup);
      expect(toastControlService.getBrowserNotSupportToastConfig).toHaveBeenCalledWith('720px');
      expect(component.toastConfig).toEqual({});
      expect(component.showToastNotification).toBe(true);
    });
  });

  describe('cancelDownload', () => {
    it('should call cancelDownload on fileDownloadService', () => {
      component.cancelDownload();

      expect(downloadFilesService.cancelDownload).toHaveBeenCalledWith(DownloadScreenType.DownloadPopup);
    });
  });

  describe('loadDownloadHistory', () => {
    it('should call loadDownloadHistory on downloadFilesFacade', () => {
      component.ngOnInit();

      expect(downloadFilesFacade.loadDownloadHistory).toHaveBeenCalledWith(10000, component.currentPage);
    });

    it('should map history items and update history files', () => {
      component.updatedHistoryFilesCount = 0;
      component.historyFiles = [];

      const mockHistory: Paginated<DownloadHistory> = {
        items: [
          {
            id: '1',
            productId: 1,
            fileType: 'pdf',
            applicationVersion: null,
            image: '',
            fileName: 'test',
            downloadedAt: '',
            isUpdateAvailable: true,
          },
          {
            id: '1',
            productId: 2,
            fileType: 'txt',
            applicationVersion: null,
            image: '',
            fileName: 'test',
            downloadedAt: '',
            isUpdateAvailable: false,
          },
        ],
        itemCount: 100,
        totalPages: 2,
        totalItems: 100,
        pageNumber: 1,
        pageSize: 50,
        loading: false,
      };

      downloadHistoryListSubject.next(mockHistory);
      component['loadDownloadHistory']();

      expect(component.updatedHistoryFilesCount).toBe(1);
      expect(component.historyFiles.length).toBe(2);
      expect(component.historyFiles[0].id).toBe('1pdf');
      expect(component.historyFiles[1].id).toBe('2txt');
    });
  });

  describe('onDestroy', () => {
    it('should complete unsubscribe$ on destroy', () => {
      const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');
      component.ngOnDestroy();
      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  describe('initializeDownloadCSV', () => {
    let saveCSVSpy: jest.SpyInstance;
    let clearDownloadCSVSpy: jest.SpyInstance;

    beforeEach(() => {
      saveCSVSpy = jest.spyOn(downloadFilesService, 'saveCSV');
      clearDownloadCSVSpy = jest.spyOn(downloadFilesFacade, 'clearDownloadCSV');
      component.isDownloadingCsv = false;
    });

    it('should set isDownloadingCsv to false and call clearDownloadCSV on failure', () => {
      component.isDownloadingCsv = true;
      component.initializeDownloadCSV();

      downloadCSVFailureSubject.next();

      expect(component.isDownloadingCsv).toBe(false);
      expect(clearDownloadCSVSpy).toHaveBeenCalled();
    });

    it('should not call saveCSV or clearDownloadCSV if no content', () => {
      component.isDownloadingCsv = true;
      component.initializeDownloadCSV();

      downloadCSVSubject.next('');

      expect(saveCSVSpy).not.toHaveBeenCalled();
      expect(clearDownloadCSVSpy).not.toHaveBeenCalled();
    });

    it('should call saveCSV and clearDownloadCSV if isDownloadingCsv is true and there is content', () => {
      component.isDownloadingCsv = true;
      component.initializeDownloadCSV();

      downloadCSVSubject.next('csv-content');

      expect(saveCSVSpy).toHaveBeenCalledWith('csv-content');
      expect(component.isDownloadingCsv).toBe(false);
      expect(clearDownloadCSVSpy).toHaveBeenCalled();
    });
  });

  describe('getFilesToDownload', () => {
    it('should return filtered files when selectedFileId is set', () => {
      component.selectedFileId = '2';
      component.downloadListFiles = [
        { id: '1', fileName: 'file1', fileType: '', image: '', applicationVersion: null },
        { id: '2', fileName: 'file2', fileType: '', image: '', applicationVersion: null },
      ];

      const result = component['getFilesToDownload']();

      expect(result).toEqual([{ id: '2', fileName: 'file2', fileType: '', image: '', applicationVersion: null }]);
    });

    it('should return selectedFiles files when selectedFileId is not set', () => {
      const mockedFiles = [
        { id: '1', fileName: 'file1', fileType: '', image: '', applicationVersion: null },
        { id: '2', fileName: 'file2', fileType: '', image: '', applicationVersion: null },
      ];

      component.selectedFileId = undefined;
      component.selectedFiles = mockedFiles;

      const result = component['getFilesToDownload']();

      expect(result).toEqual(mockedFiles);
    });
  });
  describe('updateDownloadHistory', () => {
    it('should clear historyFiles and call clearDownloadsHistory and loadDownloadHistory', () => {
      component.historyFiles = MOCK_HISTORY_ITEMS;

      component.updateDownloadHistory();

      expect(component.historyFiles).toEqual([]);
      expect(downloadFilesFacade.clearDownloadsHistory).toHaveBeenCalled();
      expect(downloadFilesFacade.loadDownloadHistory).toHaveBeenCalledWith(10000, component.currentPage);
    });
  });

  it('should update showToastNotification to false', () => {
    component.showToastNotification = true;

    component.showToastNotificationChange(false);

    expect(component.showToastNotification).toBe(false);
  });

  describe('reportFittingIssue', () => {
    it('should open the report fitting issue popup', () => {
      component.historyFiles = [
        {
          id: '1itm',
          fileName: 'file1',
          fileType: 'itm',
          applicationVersion: null,
          image: '',
          productId: 2,
          downloadedAt: '',
          isUpdateAvailable: true,
        },
        {
          id: '2itm',
          fileName: 'file2',
          fileType: 'itm',
          applicationVersion: null,
          image: '',
          productId: 2,
          downloadedAt: '',
          isUpdateAvailable: true,
        },
      ];

      component.openReportFittingIssuesPopup('2itm');

      expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.ReportFittingIssues);
      expect(fittingIssuesFacade.reportFittingIssueProductInfo).toHaveBeenCalledWith(2, 'itm', 'file2', null);
    });

    it('should display toast when report fitting issue success', () => {
      const mockSelect$ = of(true);
      jest.spyOn(storeStub, 'select').mockReturnValue(mockSelect$);

      component.ngOnInit();

      expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.ReportFittingIssues);
      expect(toastControlService.getSuccessToastConfig).toHaveBeenCalledWith(
        ActionType.ReportFittingIssue,
        null,
        '720px',
        true
      );
      expect(component.showToastNotification).toBe(true);
    });

    it('should call switchPopups when openRequestStatus is called', () => {
      component.openRequestStatus();

      expect(popupControlService.switchPopup).toHaveBeenCalled();
    });
  });
});
