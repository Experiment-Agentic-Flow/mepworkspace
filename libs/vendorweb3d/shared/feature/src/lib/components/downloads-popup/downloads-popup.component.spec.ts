import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { DownloadsPopupComponent } from './downloads-popup.component';
import { DownloadFilesService, PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import {
  DOWNLOAD_HISTORY_PAGINATED_OBJECT,
  DownloadHistory,
  DownloadsPopupContentType,
  PopupType,
  ProductDetailsFile,
} from '@hcworkspace/vendorweb3d/shared/model';
import { BasePopupComponent } from '../base-popup/base-popup.component';
import { DownloadsFilesComponent } from './downloads-files/downloads-files.component';
import { DownloadsPopupActionsComponent } from './downloads-popup-actions/downloads-popup-actions.component';
import { DownloadsPopupTitleComponent } from './downloads-popup-title/downloads-popup-title.component';
import { DxButtonModule, DxDataGridModule, DxPopupModule } from 'devextreme-angular';

describe('DownloadsPopupComponent', () => {
  let component: DownloadsPopupComponent;
  let fixture: ComponentFixture<DownloadsPopupComponent>;
  let popupControlService: PopupControlService;
  let searchFacade: Vendorweb3dSearchFacade;
  let downloadsListSubject: BehaviorSubject<ProductDetailsFile[]>;
  let showPopupSubject: BehaviorSubject<boolean>;
  let downloadHistoryListSubject: BehaviorSubject<DownloadHistory[]>;
  let downloadFilesService: DownloadFilesService;

  beforeEach(async () => {
    downloadsListSubject = new BehaviorSubject<ProductDetailsFile[]>([]);
    downloadHistoryListSubject = new BehaviorSubject<DownloadHistory[]>([]);
    showPopupSubject = new BehaviorSubject<boolean>(false);

    const popupControlServiceMock = {
      showDownloadsPopup: showPopupSubject.asObservable(),
      switchPopup: jest.fn(),
    };

    const downloadFilesServiceMock = {
      initDownloadFiles: jest.fn(),
      downloadFilesInit: new Subject<boolean>(),
    };

    const searchFacadeStub = {
      downloadsList$: downloadsListSubject.asObservable(),
      downloadHistoryList$: downloadHistoryListSubject.asObservable(),
      removeDownload: jest.fn(),
      clearDownloadsList: jest.fn(),
      addDownloads: jest.fn(),
      getHideRouteFolderPopup$: new BehaviorSubject<boolean>(false),
      loadDownloadHistory: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [
        DownloadsPopupComponent,
        BasePopupComponent,
        DownloadsFilesComponent,
        DownloadsPopupActionsComponent,
        DownloadsPopupTitleComponent,
      ],
      imports: [DxPopupModule, DxButtonModule, DxDataGridModule],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: DownloadFilesService, useValue: downloadFilesServiceMock },
        { provide: Vendorweb3dSearchFacade, useFactory: () => searchFacadeStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadsPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    downloadFilesService = TestBed.inject(DownloadFilesService);
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should return true when downloadsPopupContentType is DownloadHistory and selectedFiles is not empty', () => {
    component.downloadsPopupContentType = component.contentType.DownloadHistory;
    component.selectedFiles = [
      { id: 'file1', fileName: 'File 1', fileType: '', image: '' },
      { id: 'file2', fileName: 'File 2', fileType: '', image: '' },
    ];

    expect(component.showActions).toBe(true);
  });

  it('should return true when files is not empty', () => {
    component.downloadsPopupContentType = component.contentType.DownloadHistory;
    component.selectedFiles = [];
    component.files = [
      { id: 'file1', fileName: 'File 1', fileType: '', image: '' },
      { id: 'file2', fileName: 'File 2', fileType: '', image: '' },
    ];

    expect(component.showActions).toBe(true);
  });

  it('should return false when downloadsPopupContentType is DownloadHistory and selectedFiles is empty', () => {
    component.downloadsPopupContentType = component.contentType.DownloadHistory;
    component.selectedFiles = [];
    component.files = [];

    expect(component.showActions).toBe(false);
  });

  it('should return false when downloadsPopupContentType is not DownloadHistory and files is empty', () => {
    component.downloadsPopupContentType = DownloadsPopupContentType.DownloadList;
    component.selectedFiles = [];
    component.files = [];

    expect(component.showActions).toBe(false);
  });

  it('should load download history and set files and history files when showPopup$ is true', () => {
    const mockFiles = [
      { id: 'file1', fileName: 'File 1', fileType: '', image: '' },
      { id: 'file2', fileName: 'File 2', fileType: '', image: '' },
    ];

    showPopupSubject.next(true);
    searchFacade.downloadsList$ = of(mockFiles);
    searchFacade.downloadHistoryList$ = of(DOWNLOAD_HISTORY_PAGINATED_OBJECT);

    component.ngOnInit();

    expect(searchFacade.loadDownloadHistory).toHaveBeenCalled();
    expect(component.files).toEqual(mockFiles);
    expect(component.updatedHistoryFilesLength).toBe(10);
    expect(component.historyFiles).toEqual(DOWNLOAD_HISTORY_PAGINATED_OBJECT.items);
  });

  it('should not load download history when showPopup$ is false', () => {
    showPopupSubject.next(false);

    component.ngOnInit();

    expect(searchFacade.loadDownloadHistory).not.toHaveBeenCalled();
  });

  it('should clear the downloads list via facade', () => {
    component.clearDownloadsList();
    expect(searchFacade.clearDownloadsList).toHaveBeenCalled();
  });

  it('should call removeDownload with the correct fileId', () => {
    const fileId = 'file123';

    component.deleteFiles(fileId);

    expect(searchFacade.removeDownload).toHaveBeenCalledWith(fileId);
  });

  it('should switch content type when tab is clicked', () => {
    const event = { itemIndex: 1 };
    component.onTabClick(event);

    expect(component.downloadsPopupContentType).toBe(DownloadsPopupContentType.DownloadHistory);

    component.onTabClick({ itemIndex: 0 });
    expect(component.downloadsPopupContentType).toBe(DownloadsPopupContentType.DownloadList);
  });

  it('should handle popup hiding correctly', () => {
    component.handlePopupHiding();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.Downloads);
    expect(component.selectedIndex).toBe(0);
    expect(component.selectedFiles).toEqual([]);
    expect(component.downloadsPopupContentType).toEqual(DownloadsPopupContentType.DownloadList);
    expect(component.isVisibleToast).toBe(false);
  });

  it('should set selected files properly', () => {
    const mockFiles: ProductDetailsFile[] = [
      { id: '1', fileName: 'file1', fileType: '', image: '', sizeInBytes: 60 },
      { id: '2', fileName: 'file2', fileType: '', image: '', sizeInBytes: 60 },
    ];
    component.setSelectedFiles(mockFiles);
    expect(component.selectedFiles).toEqual(mockFiles);
  });

  it('should add selected files to the download list and show the toast', () => {
    const mockFiles: ProductDetailsFile[] = [
      { id: '1', fileName: 'file1', fileType: '', image: '', sizeInBytes: 60 },
      { id: '2', fileName: 'file2', fileType: '', image: '', sizeInBytes: 60 },
    ];
    component.setSelectedFiles(mockFiles);
    component.addToDownloadList();
    expect(searchFacade.addDownloads).toHaveBeenCalledWith(mockFiles);
    expect(component.isVisibleToast).toBe(true);
    expect(component.clearFilesSelection).toBe(true);
    expect(component.selectedFiles).toEqual([]);
  });

  it('should find the file by ID, add it to the download list, and show the toast', () => {
    const mockFiles: DownloadHistory[] = [
      {
        id: '1',
        fileName: 'file1',
        fileType: '',
        image: '',
        productId: 2,
        downloadedAt: '',
        isUpdateAvailable: true,
      },
      {
        id: '2',
        fileName: 'file2',
        fileType: '',
        image: '',
        productId: 2,
        downloadedAt: '',
        isUpdateAvailable: true,
      },
    ];

    component.historyFiles = mockFiles;

    component.findAndAddToDownloadList('1');

    expect(component.isVisibleToast).toBe(true);
    expect(component.addedFiles).toEqual([mockFiles[0]]);
    expect(searchFacade.addDownloads).toHaveBeenCalledWith([mockFiles[0]]);
  });

  it('should reset data when reviewDownloadList is called', () => {
    component.reviewDownloadList();

    expect(component.selectedIndex).toBe(0);
    expect(component.selectedFiles).toEqual([]);
    expect(component.isVisibleToast).toBe(false);
  });

  it('should complete unsubscribe$ on destroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should open the popup if hidePopup is false', () => {
    searchFacade.getHideRouteFolderPopup$ = of(false);
    component.handleDownloadFiles();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.RouteFolder);
    expect(downloadFilesService.initDownloadFiles).not.toHaveBeenCalled();
  });

  it('should initiate the download if hidePopup is true', () => {
    searchFacade.getHideRouteFolderPopup$ = of(true);
    component.handleDownloadFiles();
    expect(downloadFilesService.initDownloadFiles).toHaveBeenCalled();
    expect(popupControlService.switchPopup).not.toHaveBeenCalled();
  });

  it('should call initDownloadFiles when downloadFilesInit is true', () => {
    component.initDownload();
    downloadFilesService.downloadFilesInit.next(true);
    expect(downloadFilesService.initDownloadFiles).toHaveBeenCalled();
  });

  it('should not call initDownloadFiles when downloadFilesInit is false', () => {
    component.initDownload();
    downloadFilesService.downloadFilesInit.next(false);
    expect(downloadFilesService.initDownloadFiles).not.toHaveBeenCalled();
  });
});
