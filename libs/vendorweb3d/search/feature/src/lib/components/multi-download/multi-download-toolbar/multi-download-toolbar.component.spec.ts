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
  MultiDownloadOptions,
  PopupResponse,
  PopupType,
  PRODUCT_DETAILS_MOCK,
  ProductDetails,
  ProductFileTypeEnum,
} from '@hcworkspace/vendorweb3d/shared/model';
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

  beforeEach(async () => {
    altchaVisibilitySubject = new BehaviorSubject<{ isVisible: boolean; screenType: string }>({
      isVisible: false,
      screenType: '',
    });

    const mockDownloadFilesFacade = {
      addDownloads: jest.fn(),
      routePopupDoNotShow$: of(false),
    };

    const mockSearchFacade = {
      clearSelectedProductsWithFiles: jest.fn(),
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
      cancelDownload: jest.fn(),
      downloading: new BehaviorSubject<DownloadState>({ screenType: '', isDownloading: false }),
      downloadFilesInit: new Subject<boolean>(),
      initDownloadFiles: jest.fn(),
      challenge: new Subject<string>()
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
    component.selectedProducts = [PRODUCT_DETAILS_MOCK];
    downloadFilesFacade = TestBed.inject(Vendorweb3dDownloadFilesFacade);
    downloadFilesService = TestBed.inject(DownloadFilesService);
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    popupService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call addDownloads and clearSelectedProductsWithFiles when addToDownloads is invoked', () => {
    component.addToDownloads({ downloadOption: MultiDownloadOptions.RFA, applicationVersion: 2024 });

    expect(component.downloadOption).toBe(MultiDownloadOptions.RFA);
    expect(component.applicationVersion).toBe(2024);
    expect(component.isAddDownloadsExpanded).toBe(false);
    expect(searchFacade.clearSelectedProductsWithFiles).toHaveBeenCalled();
  });

  it('should set onlyITMOptionAvailable when all products have only ITM files', () => {
    const selectedProducts: ProductDetails[] = [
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
        material: 'Test material',
        files: [
          {
            fileName: 'file1',
            image: 'image1',
            fileType: ProductFileTypeEnum.ITM,
            applicationVersion: null,
          }
        ],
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
    const selectedProducts: ProductDetails[] = [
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
        material: 'Test material',
        files: [
          {
            fileName: 'file1',
            image: 'image1',
            fileType: ProductFileTypeEnum.RFA,
            applicationVersion: null,
          }
        ],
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
    const selectedProducts: ProductDetails[] = [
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
        material: 'Test material',
        files: [
          {
            fileName: 'file1',
            image: 'image1',
            fileType: ProductFileTypeEnum.RFA,
            applicationVersion: null,
          }
        ],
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
        material: 'Test material',
        files: [
          {
            fileName: 'file1',
            image: 'image1',
            fileType: ProductFileTypeEnum.ITM,
            applicationVersion: null,
          }
        ],
      },
    ];

    component.ngOnChanges({
      selectedProducts: { currentValue: selectedProducts, previousValue: [], firstChange: true, isFirstChange: null },
    });

    expect(component.onlyITMOptionAvailable).toBe(false);
    expect(component.onlyRFAOptionAvailable).toBe(false);
    expect(component.isAllOptionAvailable).toBe(true);
  });

  it('should call cancelDownload when cancelDownloading is invoked', () => {
    component.selectedProducts = [PRODUCT_DETAILS_MOCK];
    component.cancelDownload();
    expect(downloadFilesService.cancelDownload).toHaveBeenCalledWith(DownloadScreenType.ProductView);
  });

  it('should set isDownloading to true when downloading subject emits true for ProductView', () => {
    component.ngOnInit();
    downloadFilesService.downloading.next({ screenType: DownloadScreenType.ProductView, isDownloading: true });

    expect(component.isDownloading).toBe(true);
  });

  it('should call switchPopup when showRouteFolderPopup is invoked', () => {
    component['showRouteFolderPopup']();
    expect(popupService.switchPopup).toHaveBeenCalledWith(true, PopupType.RouteFolder, DownloadScreenType.ProductView);
  });

  it('should add files to download list', () => {
    component.addToDownloads({ downloadOption: MultiDownloadOptions.ITM, applicationVersion: null });
    const productFiles = [
      {
        productId: 1,
        id: '1itm',
        fileType: 'itm',
        applicationVersion: null,
        fileName: 'Test product',
        image: 'image1'
      },
      {
        productId: 1,
        id: '1itm',
        fileType: 'itm',
        applicationVersion: null,
        fileName: 'Test product',
        image: 'image1'
      }
    ];
    expect(downloadFilesFacade.addDownloads).toHaveBeenCalledWith(productFiles, DownloadScreenType.ProductView);
  });

  it('should call initDownloadFiles when downloadFilesInit emits true', () => {
    component.isBasicTreeStucture = false;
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

    expect(downloadFilesService.initDownloadFiles).toHaveBeenCalledWith(      [
      {
        productId: 1,
        id: '1itm',
        fileType: 'itm',
        applicationVersion: null,
        fileName: 'Test product',
        image: 'image1'
      },
      {
        productId: 1,
        id: '1itm',
        fileType: 'itm',
        applicationVersion: null,
        fileName: 'Test product',
        image: 'image1'
      }
    ],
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

      await component.download({ downloadOption: MultiDownloadOptions.ALL, applicationVersion: 2024 });

      expect(component.isDownloadExpanded).toBe(false);
      expect(component.downloadOption).toBe(MultiDownloadOptions.ALL);
      expect(component.applicationVersion).toBe(2024);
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
          material: 'Test material',
          files: [
            {
              fileName: 'file1',
              image: 'image1',
              fileType: 'rfa',
              applicationVersion: null,
            }
          ],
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
          material: 'Test material',
          files: [
            {
              fileName: 'file1',
              image: 'image1',
              fileType: 'itm',
              applicationVersion: null,
            }
          ],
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
          material: 'Test material',
          files: [
            {
              fileName: 'file1',
              image: 'image1',
              fileType: 'itm',
              applicationVersion: null,
            }
          ],
        },
      ];

      await component.download({ downloadOption: MultiDownloadOptions.RFA, applicationVersion: 2024 });

      downloadFilesService.downloadFilesInit.next({ screenType: DownloadScreenType.ProductView, initDownload: true });

      expect(downloadFilesInit).toHaveBeenCalledWith({
        initDownload: true,
        screenType: DownloadScreenType.ProductView,
      });
      expect(component.isDownloadExpanded).toBe(false);
      expect(component.downloadOption).toBe(MultiDownloadOptions.RFA);
      expect(component.applicationVersion).toBe(2024);
    });

    it('should set filesCount based on downloadOption (ITM case)', async () => {
      component.itmSelectedCount = 5;
      component.rfaSelectedCount = 10;

      await component.download({ downloadOption: MultiDownloadOptions.ITM, applicationVersion: null });

      expect(component.itmSelectedCount).toBe(5);
    });

    it('should set filesCount based on downloadOption (RFA case)', async () => {
      component.itmSelectedCount = 5;
      component.rfaSelectedCount = 10;

      await component.download({ downloadOption: MultiDownloadOptions.RFA, applicationVersion: 2025 });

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

      component.download({ downloadOption: MultiDownloadOptions.ALL, applicationVersion: 2024 });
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
          material: 'Test material',
          files: [
            {
              fileName: 'ABB',
              image: 'image2',
              fileType: 'rfa',
              applicationVersion: 2024,
              productId: 1,
              id: '1rfa2024',
            },
            {
              fileName: 'ABB',
              image: 'image1',
              fileType: 'itm',
              applicationVersion: null,
              id: '1itm',
              productId: 1,
            }
          ],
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
          material: 'Test material',
          files: [
            {
              fileName: 'ABB',
              image: 'image2',
              fileType: 'rfa',
              applicationVersion: null,
              productId: 2,
              id: '2rfa2024',
            }
          ],
        },
      ];
      const result = component['populateSelectedFilesList'](products, MultiDownloadOptions.ALL, 2024);
      expect(result).toEqual([
        { productId: 1, id: '1rfa2024', fileType: 'rfa', applicationVersion: 2024, fileName: 'ABB', image: 'image2' },
        { productId: 1, id: '1itm', fileType: 'itm', applicationVersion: null, fileName: 'ABB', image: 'image1' },
        { productId: 2, id: '2rfa2024', fileType: 'rfa', applicationVersion: 2024, fileName: 'ABB', image: 'image2' },
      ]);
    });

    it('should add only itm files when downloadOption is ITM', () => {
      const products = [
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
          material: 'Test material',
          files: [
            {
              fileName: 'ABB',
              image: 'image1',
              fileType: 'itm',
              applicationVersion: null,
              id: '1itm',
              productId: 1,
            }
          ],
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
          material: 'Test material',
          files: [
            {
              fileName: 'ABB',
              image: 'image1',
              fileType: 'itm',
              applicationVersion: null,
              id: '2itm',
              productId: 2,
            },
          ],
        },
      ];
      const result = component['populateSelectedFilesList'](products, MultiDownloadOptions.ITM);
      expect(result).toEqual([
        { productId: 1, id: '1itm', fileType: 'itm', applicationVersion: null, fileName: 'ABB', image: 'image1' },
        { productId: 2, id: '2itm', fileType: 'itm', applicationVersion: null, fileName: 'ABB', image: 'image1' },
      ]);
    });

    it('should add only rfa files when downloadOption is RFA', () => {
      const products = [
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
          material: 'Test material',
          files: [
            {
              fileName: 'ABB',
              image: 'image2',
              fileType: 'rfa',
              applicationVersion: null,
              id: '1rfa2024',
              productId: 1,
            }
          ],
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
          material: 'Test material',
          files: [
            {
              fileName: 'ABB',
              image: 'image2',
              fileType: 'rfa',
              applicationVersion: null,
              id: '2rfa2024',
              productId: 2,
            }
          ],
        },
      ];
      const result = component['populateSelectedFilesList'](products, MultiDownloadOptions.RFA, 2024);
      expect(result).toEqual([
        { productId: 1, id: '1rfa2024', fileType: 'rfa', applicationVersion: 2024, fileName: 'ABB', image: 'image2' },
        { productId: 2, id: '2rfa2024', fileType: 'rfa', applicationVersion: 2024, fileName: 'ABB', image: 'image2' },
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

  describe('downloadStatusMessage', () => {
    it('should return "Downloading File..." when isDownloadingSingleFile is true', () => {
      component.isDownloadingSingleFile = true;
      component.downloadProgressPercent = 0;
      expect(component.downloadStatusMessage).toBe('Downloading File...');
    });

    it('should return "Cancelling Download..." when isCancelingDownload is true', () => {
      component.isCancelingDownload = true;
      component.isDownloadingSingleFile = false;
      component.downloadProgressPercent = 0;
      expect(component.downloadStatusMessage).toBe('Cancelling Download...');
    });

    it('should return progress percent with two decimals when multiple files and downloadProgressPercent > 0', () => {
      component.isDownloadingSingleFile = false;
      component.downloadProgressPercent = 42.2;
      expect(component.downloadStatusMessage).toBe('Downloading Files... (42.20%)');
    });

    it('should return progress percent with two decimals when multiple files and downloadProgressPercent has more decimals', () => {
      component.isDownloadingSingleFile = false;
      component.downloadProgressPercent = 42.1234;
      expect(component.downloadStatusMessage).toBe('Downloading Files... (42.12%)');
    });

    it('should return "Downloading Files..." when multiple files and downloadProgressPercent is 0', () => {
      component.isDownloadingSingleFile = false;
      component.downloadProgressPercent = 0;
      expect(component.downloadStatusMessage).toBe('Downloading Files...');
    });
  });
});
