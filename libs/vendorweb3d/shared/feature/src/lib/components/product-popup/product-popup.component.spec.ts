import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupComponent } from './product-popup.component';
import { DownloadFilesService, PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { PopupType, Product, PRODUCT_MOCK, ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MockService } from 'ng-mocks';
import { DxButtonModule, DxDataGridModule, DxPopupModule } from 'devextreme-angular';
import { ProductPopupActionsComponent } from './product-popup-actions/product-popup-actions.component';
import { ProductPopupTitleComponent } from './product-popup-title/product-popup-title.component';
import { ProductPopupFilesComponent } from './product-popup-files/product-popup-files.component';
import { BasePopupComponent } from '../base-popup/base-popup.component';
import { StoreModule } from '@ngrx/store';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('ProductPopupComponent', () => {
  let component: ProductPopupComponent;
  let fixture: ComponentFixture<ProductPopupComponent>;
  let popupControlService: PopupControlService;
  let showPopupSubject: BehaviorSubject<boolean>;
  let dataSubject: BehaviorSubject<Product>;
  let searchFacade: Vendorweb3dSearchFacade;
  let downloadFilesService: DownloadFilesService;
  let mepAuthenticateFacade: MepAuthenticateFacade;

  beforeEach(async () => {
    const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
      addDownloads: jest.fn(),
      getHideRouteFolderPopup$: new BehaviorSubject<boolean>(false),
    });

    showPopupSubject = new BehaviorSubject<boolean>(false);
    dataSubject = new BehaviorSubject<Product>(null);

    const popupControlServiceMock = {
      showProductPopup: showPopupSubject.asObservable(),
      data: dataSubject.asObservable(),
      switchPopup: jest.fn(),
      setData: jest.fn(),
    };

    const downloadFilesServiceMock = {
      initDownloadFiles: jest.fn(),
      downloadFilesInit: new Subject<boolean>(),
    };

    const mepAuthenticateFacadeMock = {
      isAuthenticated$: of(false),
    };

    await TestBed.configureTestingModule({
      declarations: [
        ProductPopupComponent,
        BasePopupComponent,
        ProductPopupActionsComponent,
        ProductPopupTitleComponent,
        ProductPopupFilesComponent,
      ],
      imports: [DxPopupModule, DxButtonModule, DxDataGridModule, StoreModule.forRoot({})],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: DownloadFilesService, useValue: downloadFilesServiceMock },
        { provide: Vendorweb3dSearchFacade, useValue: searchFacadeStub },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacadeMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    downloadFilesService = TestBed.inject(DownloadFilesService);
    mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize popup and product on init', () => {
    component.ngOnInit();
    expect(component.product$).toStrictEqual(dataSubject.asObservable());
  });

  it('should update showPopup when showPopupSubject emits', () => {
    showPopupSubject.next(true);
    component.ngOnInit();
    component.showPopup$.subscribe((value) => {
      expect(value).toBe(true);
    });
  });

  it('should update product when dataSubject emits', () => {
    const product: Product = PRODUCT_MOCK;
    dataSubject.next(product);
    component.product$.subscribe((productData) => {
      expect(productData).toEqual(product);
    });
  });

  it('should handle popup hiding', () => {
    component.handlePopupHiding();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.Product);
    expect(popupControlService.setData).toHaveBeenCalledWith(null);
    expect(component.selectedFiles).toEqual([]);
    expect(component.isVisibleToast).toBe(false);
  });

  it('should set selected files', () => {
    const mockFiles: ProductDetailsFile[] = [
      { fileName: 'file1', fileType: 'itm', sizeInBytes: 60, image: 'test' },
      { fileName: 'file2', fileType: 'rfa', sizeInBytes: 160, image: 'test2' },
    ];
    component.setSelectedFiles(mockFiles);
    expect(component.selectedFiles).toEqual(mockFiles);
  });

  it('should show sign-in popup when not authenticated', () => {
    mepAuthenticateFacade.isAuthenticated$ = of(false);

    component.ngOnInit();

    component.addToDownloadList();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.SignIn);
  });
  it('should add selected files to download list when authenticated', () => {
    const selectedFiles: ProductDetailsFile[] = [
      { fileName: 'file1', fileType: 'itm', sizeInBytes: 60, image: 'test' },
      { fileName: 'file2', fileType: 'rfa', sizeInBytes: 160, image: 'test2' },
    ];

   component.selectedFiles = selectedFiles;

    mepAuthenticateFacade.isAuthenticated$ = of(true);

    component.ngOnInit();

    component.addToDownloadList();

    expect(searchFacade.addDownloads).toHaveBeenCalledWith(selectedFiles);
    expect(component.addedFiles).toEqual(selectedFiles);
    expect(component.selectedFiles).toEqual([]);
  });

  it('should switch popups and reset data when reviewDownloadList is called', () => {
    component.reviewDownloadList();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.Product);
    expect(popupControlService.setData).toHaveBeenCalledWith(null);
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.Downloads);
    expect(component.selectedFiles).toEqual([]);
    expect(component.isVisibleToast).toBe(false);
  });

  it('should call initDownloadFiles when downloadFilesInit emits true', () => {
    downloadFilesService.downloadFilesInit.next(true);
    component.handleDownloadFiles();
    expect(downloadFilesService.initDownloadFiles).toHaveBeenCalled();
  });

  it('should not call initDownloadFiles when downloadFilesInit emits false', () => {
    downloadFilesService.downloadFilesInit.next(false);
    component.handleDownloadFiles();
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
});
