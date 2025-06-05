import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MultiDownloadToolbarComponent } from './multi-download-toolbar.component';
import { DownloadService, Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { DownloadFilesService, PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { BehaviorSubject, of, Subject, take } from 'rxjs';
import {
  ConfirmDownloadPopupDescription,
  DownloadScreenType,
  DownloadState,
  PopupResponse,
  PopupType,
  Product,
  PRODUCT_MOCK,
  ProductFileTypeEnum,
} from '@hcworkspace/vendorweb3d/shared/model';
import { MultiDownloadOptions } from '@hcworkspace/vendorweb3d/search/model';
import { CUSTOM_ELEMENTS_SCHEMA, ElementRef } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';

describe('MultiDownloadToolbarComponent', () => {
  let component: MultiDownloadToolbarComponent;
  let fixture: ComponentFixture<MultiDownloadToolbarComponent>;
  let downloadFilesFacade: Vendorweb3dDownloadFilesFacade;
  let searchFacade: Vendorweb3dSearchFacade;
  let popupService: PopupControlService;
  let downloadFilesService: DownloadFilesService;
  let altchaVisibilitySubject: BehaviorSubject<{ isVisible: boolean; screenType: string }>;
  let isBasicActive$: BehaviorSubject<boolean>;

  beforeEach(async () => {
    isBasicActive$ = new BehaviorSubject<boolean>(false);
    altchaVisibilitySubject = new BehaviorSubject<{ isVisible: boolean; screenType: string }>({
      isVisible: false,
      screenType: '',
    });

    const mockDownloadFilesFacade = {
      addDownloads: jest.fn(),
    };

    const mockSearchFacade = {
      clearSelectedProductsWithFiles: jest.fn(),
      getIsBasicTreeViewStucture$: isBasicActive$.asObservable(),
    };

    const mockPopupControlService = {
      hideRoutePopup: of(false),
      popupResponse: new BehaviorSubject<string>(PopupResponse.Download),
      confirmDownloadPopupDescription: new BehaviorSubject<ConfirmDownloadPopupDescription>(null),
      showConfirmDownloadPopup: new BehaviorSubject<boolean>(false),
      switchPopup: jest.fn(),
      setConfirmDownloadPopupDescription: jest.fn(),
    };

    const mockFileDownloadService = {
      stopDownloading: jest.fn(),
      downloading: new BehaviorSubject<DownloadState>({ screenType: '', isDownloading: false }),
      downloadFilesInit: new Subject<boolean>(),
      initDownloadFiles: jest.fn(),
      challenge: new Subject<string>(),
    };

    await TestBed.configureTestingModule({
      declarations: [MultiDownloadToolbarComponent],
      imports: [HttpClientTestingModule],
      providers: [
        { provide: Vendorweb3dDownloadFilesFacade, useValue: mockDownloadFilesFacade },
        { provide: Vendorweb3dSearchFacade, useValue: mockSearchFacade },
        { provide: PopupControlService, useValue: mockPopupControlService },
        { provide: DownloadFilesService, useValue: mockFileDownloadService },
        { provide: CONTENT_BASE_URI, useFactory: () => 'https://cloud.dev.api.trimblecloud.com' },
        DownloadService,
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(MultiDownloadToolbarComponent);
    component = fixture.componentInstance;
    component.selectedProducts = [PRODUCT_MOCK];
    downloadFilesFacade = TestBed.inject(Vendorweb3dDownloadFilesFacade);
    downloadFilesService = TestBed.inject(DownloadFilesService);
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    popupService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

   describe('handle isBasicActive change', () => {
    it('should update isBasicActive when observable emits true', () => {
      isBasicActive$.next(true);
      fixture.detectChanges();
      expect(component.isBasicActive).toBe(true);
    });

    it('should update isBasicActive when observable emits false', () => {
      isBasicActive$.next(false);
      fixture.detectChanges();
      expect(component.isBasicActive).toBe(false);
    });
  });

  it('should call addDownloads and clearSelectedProductsWithFiles when addToDownloads is invoked', () => {
    component.addToDownloads(MultiDownloadOptions.RFA);

    expect(component.downloadOption).toBe(MultiDownloadOptions.RFA);
    expect(component.isAddDownloadsExpanded).toBe(false);
    expect(searchFacade.clearSelectedProductsWithFiles).toHaveBeenCalled();
  });

  it('should set onlyITMOptionAvailable when all products have only ITM files', () => {
    const selectedProducts: Product[] = [
      {
        id: 1,
        manufacturer: 'Material',
        description: 'ABB',
        productLine: 'Line',
        image: '',
        path: '',
        downloadPath: {
          advanced: '',
          basic: '',
        },
        isFergusonApproved: false,
        fileTypes: [ProductFileTypeEnum.ITM],
      },
    ];

    component.ngOnChanges({
      selectedProducts: { currentValue: selectedProducts, previousValue: [], firstChange: true, isFirstChange: null },
    });

    expect(component.onlyITMOptionAvailable).toBe(true);
    expect(component.onlyRFAOptionAvailable).toBe(false);
    expect(component.isAllOptionAvailable).toBe(false);
  });

  it('should set onlyRFAOptionAvailable when all products have only RFA files', () => {
    const selectedProducts: Product[] = [
      {
        id: 1,
        manufacturer: 'Material',
        description: 'ABB',
        productLine: 'Line',
        image: '',
        path: '',
        downloadPath: {
          advanced: '',
          basic: '',
        },
        isFergusonApproved: false,
        fileTypes: [ProductFileTypeEnum.RFA],
      },
    ];

    component.ngOnChanges({
      selectedProducts: { currentValue: selectedProducts, previousValue: [], firstChange: true, isFirstChange: null },
    });

    expect(component.onlyITMOptionAvailable).toBe(false);
    expect(component.onlyRFAOptionAvailable).toBe(true);
    expect(component.isAllOptionAvailable).toBe(false);
  });

  it('should set isAllOptionAvailable when products have mixed ITM and RFA files', () => {
    const selectedProducts: Product[] = [
      {
        id: 1,
        manufacturer: 'Material',
        description: 'ABB',
        productLine: 'Line',
        image: '',
        path: '',
        downloadPath: {
          advanced: '',
          basic: '',
        },
        isFergusonApproved: false,
        fileTypes: [ProductFileTypeEnum.RFA],
      },
      {
        id: 1,
        manufacturer: 'Material',
        description: 'ABB',
        productLine: 'Line',
        image: '',
        path: '',
        downloadPath: {
          advanced: '',
          basic: '',
        },
        isFergusonApproved: false,
        fileTypes: [ProductFileTypeEnum.ITM],
      },
    ];

    component.ngOnChanges({
      selectedProducts: { currentValue: selectedProducts, previousValue: [], firstChange: true, isFirstChange: null },
    });

    expect(component.onlyITMOptionAvailable).toBe(false);
    expect(component.onlyRFAOptionAvailable).toBe(false);
    expect(component.isAllOptionAvailable).toBe(true);
  });

  it('should call stopDownloading when cancelDownloading is invoked', () => {
    component.selectedProducts = [PRODUCT_MOCK];
    component.cancelDownloading();
    expect(downloadFilesService.stopDownloading).toHaveBeenCalled();
  });

  it('should set isDownloading to true when downloading subject emits true for ProductView', () => {
    component.ngOnInit();
    downloadFilesService.downloading.next({ screenType: DownloadScreenType.ProductView, isDownloading: true });

    expect(component.isDownloading).toBe(true);
  });

  it('should call switchPopup when showRouteFolderPopup is invoked', () => {
    component['showRouteFolderPopup']();
    expect(popupService.switchPopup).toHaveBeenCalledWith(true, PopupType.RouteFolder, DownloadScreenType.ProductView, undefined);
  });

  it('should add files to download list', () => {
    component.addToDownloads(MultiDownloadOptions.ITM);
    const productFiles = [{ productId: 1, id: '1itm', fileType: 'itm', applicationVersion: null, fileName: 'ABB', image: '' }];
    expect(downloadFilesFacade.addDownloads).toHaveBeenCalledWith(productFiles, DownloadScreenType.ProductView);
  });

  it('should call initDownloadFiles when downloadFilesInit emits true', () => {
    component.downloadOption = MultiDownloadOptions.ITM;
    const mockElement = {
      verify: jest.fn(),
      reset: jest.fn(),
    };
    component.altchaWidget = {
      nativeElement: mockElement,
    } as unknown as ElementRef;

    component.ngOnInit();
    downloadFilesService.downloadFilesInit.next({ screenType: DownloadScreenType.ProductView, initDownload: true });

    expect(downloadFilesService.initDownloadFiles).toHaveBeenCalledWith(
      [{ productId: 1, id: '1itm', fileType: 'itm', applicationVersion: null, fileName: 'ABB', image: '' }],
      DownloadScreenType.ProductView,
      component.altchaWidget,
      false
    );
  });

  it('should update isDownloading based on the downloading observable for ProductView', () => {
    const downloadingSubject = downloadFilesService.downloading;

    component['subscribeToDownloading']();

    downloadingSubject.next({ screenType: DownloadScreenType.ProductView, isDownloading: true });
    expect(component.isDownloading).toBe(true);

    downloadingSubject.next({ screenType: DownloadScreenType.ProductPopup, isDownloading: false });
    expect(component.isDownloading).toBe(true);

    downloadingSubject.next({ screenType: DownloadScreenType.ProductView, isDownloading: false });
    expect(component.isDownloading).toBe(false);
  });

  describe('download', () => {
    it('should show route folder popup if hideRoutePopup is false', async () => {
      popupService.hideRoutePopup = new BehaviorSubject<boolean>(false);

      const showRouteFolderPopupSpy = jest.spyOn(
        component as unknown as { showRouteFolderPopup: () => void },
        'showRouteFolderPopup'
      );

      await component.download(MultiDownloadOptions.ALL);

      expect(component.isDownloadExpanded).toBe(false);
      expect(component.downloadOption).toBe(MultiDownloadOptions.ALL);
      expect(showRouteFolderPopupSpy).toHaveBeenCalled();
    });

    it('should start download if hideRoutePopup is true', async () => {
      component.hideRoutePopup = true;

      const downloadFilesInit = jest.spyOn(downloadFilesService.downloadFilesInit, 'next');
      component.itmSelectedCount = 2;
      component.selectedProducts = [
        {
          id: 1,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
          fileTypes: ['rfa'],
        },
        {
          id: 2,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
          fileTypes: ['itm'],
        },
        {
          id: 3,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
          fileTypes: ['itm'],
        },
      ];

      await component.download(MultiDownloadOptions.RFA);

      downloadFilesService.downloadFilesInit.next({ screenType: DownloadScreenType.ProductView, initDownload: true });

      expect(downloadFilesInit).toHaveBeenCalledWith({
        initDownload: true,
        screenType: DownloadScreenType.ProductView,
      });
      expect(component.isDownloadExpanded).toBe(false);
      expect(component.downloadOption).toBe(MultiDownloadOptions.RFA);
    });

    it('should set filesCount based on downloadOption (ITM case)', async () => {
      component.itmSelectedCount = 5;
      component.rfaSelectedCount = 10;

      await component.download(ProductFileTypeEnum.ITM);

      expect(component.itmSelectedCount).toBe(5);
    });

    it('should set filesCount based on downloadOption (RFA case)', async () => {
      component.itmSelectedCount = 5;
      component.rfaSelectedCount = 10;

      await component.download(ProductFileTypeEnum.RFA);

      expect(component.rfaSelectedCount).toBe(10);
    });
  });

  describe('Altcha Complete', () => {
    it('should set altcha status and challenge id when captcha verified', () => {
      const mockElement = {
        verify: jest.fn(),
        reset: jest.fn(),
      };

      component.altchaWidget = {
        nativeElement: mockElement,
      } as unknown as ElementRef;

      const mockEvent = new CustomEvent('altchaComplete', {
        detail: {
          state: 'verified',
        },
      });

      component.download(MultiDownloadOptions.ALL);
      component.onAltchaComplete(mockEvent);

      expect(component.altchaWidget.nativeElement.reset).toHaveBeenCalled();
    });

    it('should reset capthca when captha unverified', () => {
      const mockElement = {
        verify: jest.fn(),
        reset: jest.fn(),
      };

      component.altchaWidget = {
        nativeElement: mockElement,
      } as unknown as ElementRef;

      const mockEvent = new CustomEvent('altchaComplete', {
        detail: {
          state: 'unverified',
          payload: 'payload',
        },
      });

      component.onAltchaComplete(mockEvent);

      expect(component.altchaWidget.nativeElement.reset).toHaveBeenCalled();
    });
  });

  describe('populateSelectedFilesList', () => {
    it('should add rfa and itm files when downloadOption is ALL', () => {
      const products = [
        {
          fileTypes: ['rfa', 'itm'],
          id: 1,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
        },
        {
          fileTypes: ['rfa'],
          id: 2,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
        },
      ];
      const result = component['populateSelectedFilesList'](products, MultiDownloadOptions.ALL);
      expect(result).toEqual([
        { productId: 1, id: '1rfa', fileType: 'rfa', applicationVersion: 2024, fileName: 'ABB', image: '' },
        { productId: 1, id: '1itm', fileType: 'itm', applicationVersion: null, fileName: 'ABB', image: '' },
        { productId: 2, id: '2rfa', fileType: 'rfa', applicationVersion: 2024, fileName: 'ABB', image: '' },
      ]);
    });

    it('should add only itm files when downloadOption is ITM', () => {
      const products = [
        {
          fileTypes: ['rfa', 'itm'],
          id: 1,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
        },
        {
          fileTypes: ['itm'],
          id: 2,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
        },
      ];
      const result = component['populateSelectedFilesList'](products, MultiDownloadOptions.ITM);
      expect(result).toEqual([
        { productId: 1, id: '1itm', fileType: 'itm', applicationVersion: null, fileName: 'ABB', image: '' },
        { productId: 2, id: '2itm', fileType: 'itm', applicationVersion: null, fileName: 'ABB', image: '' },
      ]);
    });

    it('should add only rfa files when downloadOption is RFA', () => {
      const products = [
        {
          fileTypes: ['rfa', 'itm'],
          id: 1,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
        },
        {
          fileTypes: ['rfa'],
          id: 2,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
        },
      ];
      const result = component['populateSelectedFilesList'](products, MultiDownloadOptions.RFA);
      expect(result).toEqual([
        { productId: 1, id: '1rfa', fileType: 'rfa', applicationVersion: 2024, fileName: 'ABB', image: '' },
        { productId: 2, id: '2rfa', fileType: 'rfa', applicationVersion: 2024, fileName: 'ABB', image: '' },
      ]);
    });
  });

  describe('onDestroy', () => {
    it('should unsubscribe on destroy', () => {
      const nextSpy = jest.spyOn(component['unsubscribe$'], 'next');
      component.ngOnDestroy();
      expect(nextSpy).toHaveBeenCalled();
    });
  });

  describe('getSelectedFileTypes', () => {
    it('should return a Set with "rfa" for MultiDownloadOptions.RFA', () => {
      const result = component['getSelectedFileTypes'](MultiDownloadOptions.RFA);
      expect(result).toEqual(new Set(['rfa']));
    });

    it('should return a Set with "itm" for MultiDownloadOptions.ITM', () => {
      const result = component['getSelectedFileTypes'](MultiDownloadOptions.ITM);
      expect(result).toEqual(new Set(['itm']));
    });

    it('should return an empty Set for MultiDownloadOptions.ALL', () => {
      const result = component['getSelectedFileTypes'](MultiDownloadOptions.ALL);
      expect(result).toEqual(new Set());
    });

    it('should return an empty Set for an unknown download option', () => {
      const result = component['getSelectedFileTypes']('UNKNOWN_OPTION' as MultiDownloadOptions);
      expect(result).toEqual(new Set());
    });
  });

  describe('showConfirmDownloadPopup', () => {
    it('should show confirm download popup and handle the user response', async () => {
      const filesCount = 2;
      const fileType = 'rfa';

      const spySwitchPopup = jest.spyOn(component['popupControlService'], 'switchPopup');
      popupService.popupResponse.next(PopupResponse.Download);
      popupService.confirmDownloadPopupDescription.next({ filesCount: 2, fileType: 'rfa', selectedFilesCount: 3 });

      const response = await component['showConfirmDownloadPopup'](fileType, filesCount);

      expect(spySwitchPopup).toHaveBeenCalledWith(true, PopupType.ConfirmDownload);
      expect(response).toBe(PopupResponse.Download);
    });

    it('should handle cancel response from the popup', async () => {
      const filesCount = 2;
      const fileType = 'rfa';

      popupService.popupResponse.next(PopupResponse.Cancel);

      const response = await component['showConfirmDownloadPopup'](fileType, filesCount);

      expect(response).toBe(PopupResponse.Cancel);
    });
  });

  describe('isAltchaStatusVisible$', () => {
    it('should emit true when screenType is ProductView and isVisible is true', () => {
      altchaVisibilitySubject.next({
        isVisible: true,
        screenType: DownloadScreenType.ProductView,
      });
      component.ngOnInit();
      component.isAltchaStatusVisible$.pipe(take(1)).subscribe((value) => {
        expect(value).toBe(true);
      });
    });

    it('should emit false when screenType is missing and isVisible is false', () => {
      altchaVisibilitySubject.next({
        isVisible: false,
        screenType: null,
      });
      component.isAltchaStatusVisible$.pipe(take(1)).subscribe((value) => {
        expect(value).toBe(false);
      });
    });
  });
});
