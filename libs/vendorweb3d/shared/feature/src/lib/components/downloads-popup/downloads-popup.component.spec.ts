import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { DownloadsPopupComponent } from './downloads-popup.component';
import { DownloadFilesService, PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { DownloadsPopupContentType, PopupType, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { MockService } from 'ng-mocks';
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
  let downloadsListSubject: BehaviorSubject<ProductFile[]>;
  let showPopupSubject: BehaviorSubject<boolean>;
  let downloadFilesService: DownloadFilesService;

  beforeEach(async () => {
    downloadsListSubject = new BehaviorSubject<ProductFile[]>([]);
    showPopupSubject = new BehaviorSubject<boolean>(false);

    const popupControlServiceMock = {
      showDownloadsPopup: showPopupSubject.asObservable(),
      switchPopup: jest.fn(),
    };

    const downloadFilesServiceMock = {
      initDownloadFiles: jest.fn(),
      downloadFilesInit: new Subject<boolean>(),
    };

    const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
      downloadsList$: downloadsListSubject.asObservable(),
      removeDownload: jest.fn(),
      clearDownloadsList: jest.fn(),
      addDownloads: jest.fn(),
      getHideRouteFolderPopup$: new BehaviorSubject<boolean>(false),
    });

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

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize showPopup$ and downloadsList$ on init', () => {
    component.ngOnInit();
    expect(component.showPopup$).toStrictEqual(showPopupSubject.asObservable());

    const mockFiles: ProductFile[] = [
      { id: 1, fileName: 'file1', fileType: '', size: '60' },
      { id: 2, fileName: 'file2', fileType: '', size: '80' },
    ];
    downloadsListSubject.next(mockFiles);

    expect(component.files).toEqual(mockFiles);
  });

  it('should delete files using the facade', () => {
    component.deleteFiles(1);
    expect(searchFacade.removeDownload).toHaveBeenCalledWith(1);
  });

  it('should clear the downloads list using the facade', () => {
    component.clearDownloadsList();
    expect(searchFacade.clearDownloadsList).toHaveBeenCalled();
  });

  it('should switch content type when tab is clicked', () => {
    const event = { itemIndex: 1 };
    component.onTabClick(event);

    expect(component.downloadsPopupContentType).toBe(DownloadsPopupContentType.DownloadHistory);

    component.onTabClick({ itemIndex: 0 });
    expect(component.downloadsPopupContentType).toBe(DownloadsPopupContentType.DownloadList);
  });

  it('should handle popup hiding', () => {
    component.handlePopupHiding();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.Downloads);
    expect(component.selectedIndex).toBe(0);
    expect(component.selectedFiles).toEqual([]);
    expect(component.downloadsPopupContentType).toEqual(DownloadsPopupContentType.DownloadList);
    expect(component.isVisibleToast).toBe(false);
  });

  it('should set selected files', () => {
    const mockFiles: ProductFile[] = [
      { id: 1, fileName: 'file1', fileType: '', size: '60' },
      { id: 2, fileName: 'file2', fileType: '', size: '80' },
    ];
    component.setSelectedFiles(mockFiles);
    expect(component.selectedFiles).toEqual(mockFiles);
  });

  it('should add selected files to download list', () => {
    const mockFiles: ProductFile[] = [
      { id: 1, fileName: 'file1', fileType: '', size: '60' },
      { id: 2, fileName: 'file2', fileType: '', size: '60' },
    ];
    component.setSelectedFiles(mockFiles);
    component.addToDownloadList();
    expect(searchFacade.addDownloads).toHaveBeenCalledWith(mockFiles);
    expect(component.isVisibleToast).toBe(true);
    expect(component.clearFilesSelection).toBe(true);
    expect(component.selectedFiles).toEqual([]);
  });

  it('should find the file by ID, add it to the download list, and show the toast', () => {
    const mockFiles: ProductFile[] = [
      { id: 1, fileName: 'file1', fileType: '', size: '60' },
      { id: 2, fileName: 'file2', fileType: '', size: '80' },
    ];

    component.historyFiles = mockFiles;

    component.findAndAddToDownloadList(1);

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

  it('should not call initDownloadFiles when downloadFilesInit emits false', () => {
    downloadFilesService.downloadFilesInit.next(false);
    component.initDownload();
    expect(downloadFilesService.initDownloadFiles).not.toHaveBeenCalled();
  });

  it('should call switchPopup with true and PopupType.RouteFolder when handleDownloadFiles is called and getHideRouteFolderPopup$ emits false', () => {
    component.handleDownloadFiles();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.RouteFolder);
  });

  it('should call initDownloadFiles when handleDownloadFiles is called and getHideRouteFolderPopup$ emits true', () => {
    searchFacade.getHideRouteFolderPopup$ = of(true);

    component.handleDownloadFiles();

    expect(downloadFilesService.initDownloadFiles).toHaveBeenCalled();
  });

  it('should not call switchPopup when handleDownloadFiles is called and getHideRouteFolderPopup$ emits true', () => {
    searchFacade.getHideRouteFolderPopup$ = of(true);

    component.handleDownloadFiles();

    expect(popupControlService.switchPopup).not.toHaveBeenCalledWith(true, PopupType.RouteFolder);
  });
});
