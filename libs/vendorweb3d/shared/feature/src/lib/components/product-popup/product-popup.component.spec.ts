import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupComponent } from './product-popup.component';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { DownloadFilesService } from '../../services/download-files/download-files.service';
import { BehaviorSubject, of, Subject } from 'rxjs';
import {
  ActionType,
  DownloadFilesData,
  DownloadScreenType,
  DownloadState,
  MultiDownloadOptions,
  PopupType,
  PRODUCT_DETAILS_MOCK,
  ProductDetails,
} from '@hcworkspace/vendorweb3d/shared/model';
import { ToastControlService } from '../../services/toast-control/toast-control.service';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import {
  DownloadService,
  UserAccessLevelFacade,
  Vendorweb3dDownloadFilesFacade,
  Vendorweb3dGuestTermsFacade,
} from '@hcworkspace/vendorweb3d/shared/data-access';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { MockService } from 'ng-mocks';
import { GuestTermsService } from '../../services/guest-terms/guest-terms.service';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

describe('ProductPopupComponent', () => {
  let component: ProductPopupComponent;
  let fixture: ComponentFixture<ProductPopupComponent>;
  let popupService: PopupControlService;
  let downloadFilesFacade: Vendorweb3dDownloadFilesFacade;
  let userAccessLevelFacade: UserAccessLevelFacade;
  let toastControlService: ToastControlService;
  let downloadFilesService: DownloadFilesService;
  let guestTermsFacade: Vendorweb3dGuestTermsFacade;
  let guestTermsService: GuestTermsService;
  let authenticationStateSubject: BehaviorSubject<{
    hasExtendedAccess: boolean;
    isAuthenticated: boolean;
    hasUnlicensedTIDAccess: boolean;
  }>;

  beforeEach(() => {
    authenticationStateSubject = new BehaviorSubject({
      hasExtendedAccess: true,
      isAuthenticated: true,
      hasUnlicensedTIDAccess: false,
    });

    const mockPopupService = {
      data: new Subject<ProductDetails>(),
      switchPopup: jest.fn(),
      setData: jest.fn(),
      hideRoutePopup: of(false),
    };

    const mockFileDownloadService = {
      downloading: new Subject<DownloadState>(),
      downloadFilesInit: new Subject<boolean>(),
      initDownloadFiles: jest.fn(),
      isDownloadInProgress: jest.fn(),
      checkDownloadingProgress: jest.fn(),
      resetObservables: jest.fn(),
      downloadFilesSuccess: new Subject<DownloadFilesData>(),
      downloadFilesFailed: new Subject<DownloadFilesData>(),
      browserNotSupportError: new Subject<string>(),
      openHistoryTab: {
        next: jest.fn(),
      },
      challenge: new Subject<string>(),
    };

    const mockDownloadFilesFacade = {
      addDownloads: jest.fn(),
      routePopupDoNotShow$: of(true),
      downloadsList$: new BehaviorSubject({ items: [] }),
    };

    const mockUserAccessLevelFacade = {
      authenticationState$: authenticationStateSubject.asObservable(),
    };

    const mockToastControlService = {
      getSuccessToastConfig: jest.fn().mockReturnValue({}),
      getFailedToastConfig: jest.fn().mockReturnValue({}),
      getBrowserNotSupportToastConfig: jest.fn().mockReturnValue({}),
    };

    const guestTermsFacadeStub = {
      acceptedGuestTerms$: of(false),
    };

    const guestTermsServiceStub = MockService(GuestTermsService, {
      setGuestTerms: jest.fn(),
      setTermsComplete: jest.fn(),
      setTermsPopupType: jest.fn(),
      guestTermsComplete: new Subject<boolean>(),
      guestTermsPopupType: new Subject<PopupType>(),
    });

    TestBed.configureTestingModule({
      declarations: [ProductPopupComponent],
      imports: [HttpClientTestingModule],
      providers: [
        { provide: PopupControlService, useValue: mockPopupService },
        { provide: DownloadFilesService, useValue: mockFileDownloadService },
        { provide: Vendorweb3dDownloadFilesFacade, useValue: mockDownloadFilesFacade },
        { provide: UserAccessLevelFacade, useValue: mockUserAccessLevelFacade },
        { provide: ToastControlService, useValue: mockToastControlService },
        { provide: Vendorweb3dGuestTermsFacade, useValue: guestTermsFacadeStub },
        { provide: GuestTermsService, useValue: guestTermsServiceStub },
        { provide: CONTENT_BASE_URI, useFactory: () => 'https://cloud.dev.api.trimblecloud.com' },
        { provide: ENVIRONMENT_TYPE, useValue: 'dev' },
        DownloadService,
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductPopupComponent);
    component = fixture.componentInstance;

    popupService = TestBed.inject(PopupControlService);
    downloadFilesFacade = TestBed.inject(Vendorweb3dDownloadFilesFacade);
    userAccessLevelFacade = TestBed.inject(UserAccessLevelFacade);
    downloadFilesService = TestBed.inject(DownloadFilesService);
    toastControlService = TestBed.inject(ToastControlService);
    guestTermsFacade = TestBed.inject(Vendorweb3dGuestTermsFacade);
    guestTermsService = TestBed.inject(GuestTermsService);
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should subscribe to authenticationState$ on initialization and set properties', () => {
      component.ngOnInit();

      expect(component.hasExtendedAccess).toBe(true);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(false);
    });

    it('should update both properties when authenticationState$ emits new value', () => {
      component.ngOnInit();

      authenticationStateSubject.next({
        hasExtendedAccess: false,
        isAuthenticated: true,
        hasUnlicensedTIDAccess: true,
      });

      expect(component.hasExtendedAccess).toBe(false);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(true);
    });

    it('should initialize product details and populate product files list', () => {
      component.ngOnInit();

      popupService.data.next(PRODUCT_DETAILS_MOCK);
      expect(component.productDetails).toEqual(PRODUCT_DETAILS_MOCK);
      expect(component.productFilesList).toEqual([
        {
          ...PRODUCT_DETAILS_MOCK.files[0],
          id: '1itm',
          productId: 1,
          path: PRODUCT_DETAILS_MOCK.path,
        },
        {
          ...PRODUCT_DETAILS_MOCK.files[1],
          id: '1itm',
          productId: 1,
          path: PRODUCT_DETAILS_MOCK.path,
        },
      ]);
    });

    it('should not set productDetails or populate productFilesList if no product is emitted', () => {
      component.ngOnInit();
      popupService.data.next(undefined);
      expect(component.productDetails).toBeUndefined();
      expect(component.productFilesList).toEqual([]);
    });
  });

  describe('Popup Control', () => {
    it('should close the popup', () => {
      component.closePopup();
      expect(popupService.switchPopup).toHaveBeenCalledWith(false, PopupType.Product);
      expect(popupService.setData).toHaveBeenCalledWith(null);
    });
  });

  describe('File Download', () => {
    test.each([
      {
        hasExtendedAccess: true,
        isAuthenticatedWithTIDButNoLicense: false,
        testName: 'user has extended access'
      },
      {
        hasExtendedAccess: false,
        isAuthenticatedWithTIDButNoLicense: true,
        testName: 'user is authenticated with TID but no license'
      },
    ])('should add files to download list when $testName', ({ hasExtendedAccess, isAuthenticatedWithTIDButNoLicense }) => {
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
              id: '1itm',
              productId: 1,
              image: '',
              applicationVersion: null,
            },
          ],
        };
        (downloadFilesFacade.downloadsList$ as BehaviorSubject<any>).next(mockDownloadsList);

        component.hasExtendedAccess = hasExtendedAccess;
        component.isAuthenticatedWithTIDButNoLicense = isAuthenticatedWithTIDButNoLicense;
        component.productFilesList = [
          {
            fileType: 'itm',
            fileName: 'file1',
            id: '1itm',
            productId: 1,
            image: '',
            applicationVersion: null,
          },
        ];

        jest.spyOn(downloadFilesFacade, 'addDownloads').mockImplementation((filesToAdd, screenType) => {
          mockDownloadsList.items.push(...filesToAdd);

          (downloadFilesFacade.downloadsList$ as BehaviorSubject<any>).next(mockDownloadsList);
        });

        component.addFilesToDownloadList({ downloadOption: MultiDownloadOptions.ITM });

        expect(component.selectedDownloadOptions).toStrictEqual({ downloadOption: MultiDownloadOptions.ITM });
        expect(downloadFilesFacade.addDownloads).toHaveBeenCalledWith(
          [component.productFilesList[0]],
          DownloadScreenType.ProductPopup
        );
        expect(toastControlService.getSuccessToastConfig).toHaveBeenCalledWith(
          ActionType.AddToDownload,
          1,
          '560px',
          true,
          1,
          2
        );
        expect(component.showToastNotification).toBe(true);
      });

    it('should show DownloadInProgress popup if a download is already in progress when initiateFileDownload is called', () => {
      const isDownloadInProgressSpy = jest.spyOn(downloadFilesService, 'isDownloadInProgress').mockReturnValue(true);
      const switchPopupSpy = jest.spyOn(popupService, 'switchPopup');
      const event = { downloadOptions: { downloadOption: MultiDownloadOptions.ITM }, fileId: 123 };

      component.initiateFileDownload(event);

      expect(isDownloadInProgressSpy).toHaveBeenCalled();
      expect(switchPopupSpy).toHaveBeenCalledWith(true, PopupType.DownloadInProgress);
    });

    it('should prompt user to authenticate when user has no extended access and no TID access', () => {
      component.hasExtendedAccess = false;
      component.isAuthenticatedWithTIDButNoLicense = false;
      component.addFilesToDownloadList(null);
      expect(popupService.switchPopup).toHaveBeenCalledWith(true, PopupType.SignIn);
    });

    it('should call initDownloadFiles with files when downloadFilesInit emits true', () => {
      component.isBasicTreeStructure = false;
      component.productFilesList = [
        {
          fileType: 'itm',
          fileName: 'file1',
          id: '1itm',
          productId: 1,
          image: '',
          applicationVersion: null,
        },
      ];

      component.ngOnInit();
      downloadFilesService.downloadFilesInit.next({
        screenType: DownloadScreenType.ProductPopup,
        initDownload: true,
      });

      expect(downloadFilesService.initDownloadFiles).toHaveBeenCalledWith(
        [component.productFilesList[0]],
        DownloadScreenType.ProductPopup,
        false
      );
    });

    it('should show guest terms popup when not authenticated and guest terms not accepted', () => {
      const acceptedGuestTerms$ = new Subject<boolean>();
      guestTermsFacade.acceptedGuestTerms$ = acceptedGuestTerms$.asObservable();
      component.hasExtendedAccess = false;
      component.isAuthenticatedWithTIDButNoLicense = false;
      component.initiateFileDownload({ downloadOptions: { downloadOption: MultiDownloadOptions.ITM }, fileId: 1 });
      acceptedGuestTerms$.next(false);
      expect(guestTermsService.setTermsPopupType).toHaveBeenCalledWith(PopupType.Product);
      expect(popupService.switchPopup).toHaveBeenCalledWith(true, PopupType.Guest);
    });

    test.each([
      {
        hasExtendedAccess: true,
        isAuthenticatedWithTIDButNoLicense: false,
      },
      {
        hasExtendedAccess: false,
        isAuthenticatedWithTIDButNoLicense: true,
      },
    ])(
      'should initiate file download and call hideRoutePopupResolver',
      ({ hasExtendedAccess, isAuthenticatedWithTIDButNoLicense }) => {
        component.hasExtendedAccess = hasExtendedAccess;
        component.isAuthenticatedWithTIDButNoLicense = isAuthenticatedWithTIDButNoLicense;
        const spy = jest.spyOn(component, 'hideRoutePopupResolver');

        const acceptedGuestTerms$ = new Subject<boolean>();
        guestTermsFacade.acceptedGuestTerms$ = acceptedGuestTerms$.asObservable();

        component.initiateFileDownload({ downloadOptions: { downloadOption: MultiDownloadOptions.ITM }, fileId: 1 });
        acceptedGuestTerms$.next(false);

        expect(spy).toHaveBeenCalled();
      });

    describe('Download Notifications', () => {
      test.each([
        {
          hasExtendedAccess: true,
          isAuthenticatedWithTIDButNoLicense: false,
        },
        {
          hasExtendedAccess: false,
          isAuthenticatedWithTIDButNoLicense: true,
        },
      ])('should handle download is successful', ({ hasExtendedAccess, isAuthenticatedWithTIDButNoLicense }) => {
        component.hasExtendedAccess = hasExtendedAccess;
        component.isAuthenticatedWithTIDButNoLicense = isAuthenticatedWithTIDButNoLicense;
        component.ngOnInit();

        const downloadedIds = ['1', '2'];
        downloadFilesService.downloadFilesSuccess.next({
          screenType: DownloadScreenType.ProductPopup,
          filesIds: downloadedIds,
        });

        expect(toastControlService.getSuccessToastConfig).toHaveBeenCalledWith(
          ActionType.Download,
          downloadedIds.length,
          '560px',
          true
        );
        expect(component.toastConfig).toEqual({});
        expect(component.showToastNotification).toBe(true);
      });

      it('should handle download failure', () => {
        component.ngOnInit();
        const failedProductIds = ['1', '2'];
        downloadFilesService.downloadFilesFailed.next({
          screenType: DownloadScreenType.ProductPopup,
          filesIds: failedProductIds,
        });
        expect(toastControlService.getFailedToastConfig).toHaveBeenCalledWith(
          failedProductIds.length,
          undefined,
          '560px'
        );
        expect(component.toastConfig).toEqual({});
        expect(component.showToastNotification).toBe(true);
      });

      it('should display toast notification on downloadFilesFailed even if no failed product IDs', () => {
        component.ngOnInit();
        downloadFilesService.downloadFilesFailed.next({ screenType: DownloadScreenType.ProductPopup, filesIds: [] });
        expect(toastControlService.getFailedToastConfig).toHaveBeenCalledWith(0, undefined, '560px');
        expect(component.toastConfig).toEqual({});
        expect(component.showToastNotification).toBe(true);
      });

      it('should display toast notification if downloadFilesFailed with message', () => {
        component.ngOnInit();
        downloadFilesService.downloadFilesFailed.next({
          screenType: DownloadScreenType.ProductPopup,
          message: 'Test message',
          filesIds: [],
        });
        expect(toastControlService.getFailedToastConfig).toHaveBeenCalledWith(0, 'Test message', '560px');
        expect(component.toastConfig).toEqual({});
        expect(component.showToastNotification).toBe(true);
      });

      it('should handle browser not supported error', () => {
        component.ngOnInit();
        downloadFilesService.browserNotSupportError.next(DownloadScreenType.ProductPopup);
        expect(toastControlService.getBrowserNotSupportToastConfig).toHaveBeenCalledWith('560px');
        expect(component.toastConfig).toEqual({});
        expect(component.showToastNotification).toBe(true);
      });
    });

    it('should call switchPopup and setData with correct parameters', () => {
      component['switchPopups']();

      expect(popupService.switchPopup).toHaveBeenCalledWith(false, PopupType.Product);
      expect(popupService.switchPopup).toHaveBeenCalledWith(true, PopupType.Downloads);
      expect(popupService.setData).toHaveBeenCalledWith(null);
    });

    it('should call switchPopups when openDownloadHistory is called', () => {
      component.openDownloadHistory();

      expect(popupService.switchPopup).toHaveBeenCalled();
    });

    it('should call switchPopups when openDownloadList is called', () => {
      component.openDownloadList();

      expect(popupService.switchPopup).toHaveBeenCalled();
    });

    it('should call downloadFilesInit.next when startFileDownload is called', () => {
      const nextSpy = jest.spyOn(downloadFilesService.downloadFilesInit, 'next');

      component['startFileDownload']();

      expect(nextSpy).toHaveBeenCalled();
    });

    it('should call switchPopup with true and RouteFolder when showRouteFolderPopup is called', () => {
      component['showRouteFolderPopup']();

      expect(popupService.switchPopup).toHaveBeenCalledWith(true, PopupType.RouteFolder, DownloadScreenType.ProductPopup);
    });

    it('should call showRouteFolderPopup when hidePopup is false', () => {
      const startFileDownloadSpy = jest.spyOn(
        component as unknown as { startFileDownload: () => void },
        'startFileDownload'
      );

      const showRouteFolderPopupSpy = jest.spyOn(
        component as unknown as { showRouteFolderPopup: () => void },
        'showRouteFolderPopup'
      );

      component.hideRoutePopupResolver(false);

      expect(showRouteFolderPopupSpy).toHaveBeenCalled();
      expect(startFileDownloadSpy).not.toHaveBeenCalled();
    });

    it('should call startFileDownload when hidePopup is true', () => {
      const startFileDownloadSpy = jest.spyOn(
        component as unknown as { startFileDownload: () => void },
        'startFileDownload'
      );

      const showRouteFolderPopupSpy = jest.spyOn(
        component as unknown as { showRouteFolderPopup: () => void },
        'showRouteFolderPopup'
      );

      component.hideRoutePopupResolver(true);

      expect(startFileDownloadSpy).toHaveBeenCalled();
      expect(showRouteFolderPopupSpy).not.toHaveBeenCalled();
    });

    it('should call hideRoutePopupResolver when guestTermsComplete is true and termsPopupType is Product', () => {
      const spy = jest.spyOn(component, 'hideRoutePopupResolver');

      component['subscribeToGuestTerms']();

      guestTermsService.guestTermsComplete.next(true);
      guestTermsService.guestTermsPopupType.next(PopupType.Product);

      expect(spy).toHaveBeenCalledWith(component.hideRoutePopup);
    });

    it('should update showToastNotification to false', () => {
      component.showToastNotification = true;

      component.showToastNotificationChange(false);

      expect(component.showToastNotification).toBe(false);
    });

    it('should update downloading state when fileDownloadService emits a matching DownloadState', () => {
      component.ngOnInit();

      downloadFilesService.downloading.next({
        screenType: DownloadScreenType.ProductPopup,
        isDownloading: true,
        isDownloadingSingleFile: false,
        isCancelingDownload: false,
        progressPercent: 0
      });

      expect(component.isDownloading).toBe(true);

      downloadFilesService.downloading.next({
        screenType: DownloadScreenType.ProductPopup,
        isDownloading: false,
        isDownloadingSingleFile: false,
        isCancelingDownload: false,
        progressPercent: 0
      });

      expect(component.isDownloading).toBe(false);
    });

    describe('calculateDownloadFilesCount', () => {
      it('should return the correct count of files to download', () => {
        component.productFilesList = [
          {
            fileType: MultiDownloadOptions.ITM,
            fileName: 'itm-file',
            id: 'itm1',
            productId: 1,
            image: '',
            applicationVersion: null,
          },
          {
            fileType: MultiDownloadOptions.RFA,
            fileName: 'rfa-file',
            id: 'rfa1',
            productId: 1,
            image: '',
            applicationVersion: null,
          },
        ];
        component.selectedDownloadOptions = {
          downloadOption: MultiDownloadOptions.ALL,
          applicationVersion: 2024,
        };

        // @ts-expect-error testing private method
        const count = component.calculateDownloadFilesCount();

        expect(count).toBe(2);
      });
    });

    describe('getFilesToDownload', () => {
      beforeEach(() => {
        component.productFilesList = [
          {
            fileType: MultiDownloadOptions.ITM,
            fileName: 'itm-file',
            id: 'itm1',
            productId: 1,
            image: '',
            applicationVersion: null,
          },
          {
            fileType: MultiDownloadOptions.RFA,
            fileName: 'rfa-file',
            id: 'rfa1',
            productId: 1,
            image: '',
            applicationVersion: null,
          },
        ];
      });

      it('should return all productFilesList if selectedDownloadOptions is not set', () => {
        component.selectedDownloadOptions = undefined;
        // @ts-expect-error testing private method
        const result = component.getFilesToDownload();
        expect(result).toEqual(component.productFilesList);
      });

      it('should return all files, updating RFA files with applicationVersion, when downloadOption is ALL', () => {
        component.selectedDownloadOptions = {
          downloadOption: MultiDownloadOptions.ALL,
          applicationVersion: 2024,
        };
        // @ts-expect-error testing private method
        const result = component.getFilesToDownload();
        expect(result.length).toBe(2);
        // ITM remains unchanged
        expect(result[0]).toEqual(component.productFilesList[0]);
        // RFA file updated
        expect(result[1]).toEqual({
          ...component.productFilesList[1],
          id: 'rfa12024',
          applicationVersion: 2024,
        });
      });

      it('should return only ITM files when downloadOption is ITM', () => {
        component.selectedDownloadOptions = {
          downloadOption: MultiDownloadOptions.ITM,
        };
        // @ts-expect-error testing private method
        const result = component.getFilesToDownload();
        expect(result).toEqual([
          {
            fileType: MultiDownloadOptions.ITM,
            fileName: 'itm-file',
            id: 'itm1',
            productId: 1,
            image: '',
            applicationVersion: null,
          },
        ]);
      });

      it('should return only RFA files with updated id and applicationVersion when downloadOption is RFA', () => {
        component.selectedDownloadOptions = {
          downloadOption: MultiDownloadOptions.RFA,
          applicationVersion: 2025,
        };
        // @ts-expect-error testing private method
        const result = component.getFilesToDownload();
        expect(result).toEqual([
          {
            ...component.productFilesList[1],
            id: 'rfa12025',
            applicationVersion: 2025,
          },
        ]);
      });

      it('should set applicationVersion to null if not provided for RFA', () => {
        component.selectedDownloadOptions = {
          downloadOption: MultiDownloadOptions.RFA,
        };
        // @ts-expect-error testing private method
        const result = component.getFilesToDownload();
        expect(result).toEqual([
          {
            ...component.productFilesList[1],
            id: 'rfa1',
            applicationVersion: null,
          },
        ]);
      });

      it('should return empty array for unknown downloadOption', () => {
        component.selectedDownloadOptions = {
          downloadOption: 'UNKNOWN_OPTION' as MultiDownloadOptions,
        };
        // @ts-expect-error testing private method
        const result = component.getFilesToDownload();
        expect(result).toEqual([]);
      });
    });
  });
});