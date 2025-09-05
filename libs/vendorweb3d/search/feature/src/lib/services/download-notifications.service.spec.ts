import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { DownloadNotificationsService } from './download-notifications.service';
import { DownloadScreenType, ScreenDownloads, ToastMode } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadFilesService, ToastControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

describe('DownloadNotificationsService', () => {
  interface ToastControlServiceModel {
    getFailedToastConfig: jest.Mock;
    getSuccessToastConfig: jest.Mock;
    getBrowserNotSupportToastConfig: jest.Mock;
  }
  interface DownloadFilesFacadeModel {
    downloadsList$: BehaviorSubject<ScreenDownloads>;
  }
  interface DownloadFilesServiceModel {
    downloadFilesFailed: Subject<{ screenType: DownloadScreenType; ids: string[] }>;
    downloadFilesSuccess: Subject<{ screenType: DownloadScreenType; ids: string[] }>;
    browserNotSupportError: Subject<string>;
  }
  let service: DownloadNotificationsService;
  let toastControlService: jest.Mocked<ToastControlServiceModel>;
  let downloadFilesService: jest.Mocked<DownloadFilesServiceModel>;
  let downloadFilesFacade: jest.Mocked<DownloadFilesFacadeModel>;

  beforeEach(() => {
    toastControlService = {
      getFailedToastConfig: jest.fn(),
      getSuccessToastConfig: jest.fn(),
      getBrowserNotSupportToastConfig: jest.fn(),
    };

    downloadFilesService = {
      downloadFilesFailed: new Subject(),
      downloadFilesSuccess: new Subject(),
      browserNotSupportError: new Subject(),
    };

    downloadFilesFacade = {
      downloadsList$: new BehaviorSubject<ScreenDownloads>({ screenType: null, addedItemsCount: 0, items: [] }),
    };

    TestBed.configureTestingModule({
      providers: [
        DownloadNotificationsService,
        { provide: ToastControlService, useValue: toastControlService },
        { provide: DownloadFilesService, useValue: downloadFilesService },
        { provide: Vendorweb3dDownloadFilesFacade, useValue: downloadFilesFacade },
      ],
    });

    service = TestBed.inject(DownloadNotificationsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('initDownloadFilesFailedNotification', () => {
    it('should trigger failed download notification', () => {
      const configMock = {
        width: '500px',
        mode: ToastMode.Success,
        filesCount: 1,
        message: 'Download failed',
      };

      toastControlService.getFailedToastConfig.mockReturnValue(configMock);

      service.initDownloadFilesFailedNotification();
      downloadFilesService.downloadFilesFailed.next({
        screenType: DownloadScreenType.ProductView,
        ids: ['1', '2', '3'],
      });

      service.toastConfig$.subscribe((config) => {
        expect(config).toEqual(configMock);
      });
    });
  });

  it('initDownloadFilesSuccessNotification should trigger success download notification', () => {
    const isUserAuthenticated = true;
    const configMock = {
      width: '500px',
      mode: ToastMode.Success,
      filesCount: 1,
      message: 'Download successful',
    };

    toastControlService.getSuccessToastConfig.mockReturnValue(configMock);

    service.initDownloadFilesSuccessNotification(isUserAuthenticated);
    downloadFilesService.downloadFilesSuccess.next({
      screenType: DownloadScreenType.ProductView,
      ids: ['1', '2', '3'],
    });

    service.toastConfig$.subscribe((config) => {
      expect(config).toEqual(configMock);
    });
  });

  it('initBrowserNotSupportNotification should trigger browser not supported notification', () => {
    const configMock = {
      width: '500px',
      mode: ToastMode.Success,
      filesCount: 1,
      message: 'Browser not supported',
    };

    toastControlService.getBrowserNotSupportToastConfig.mockReturnValue(configMock);

    service.initBrowserNotSupportNotification();
    downloadFilesService.browserNotSupportError.next(DownloadScreenType.ProductView);

    service.toastConfig$.subscribe((config) => {
      expect(config).toEqual(configMock);
    });
  });

  it('initAddToDownloadsListNotification should trigger add to downloads list notification', () => {
    const isUserAuthenticated = true;
    const configMock = {
      width: '500px',
      mode: ToastMode.Success,
      filesCount: 1,
      message: 'Added to download list',
    };

    toastControlService.getSuccessToastConfig.mockReturnValue(configMock);

    service.initAddToDownloadsListNotification(isUserAuthenticated);
    downloadFilesFacade.downloadsList$['next']({
      screenType: DownloadScreenType.ProductView,
      addedItemsCount: 2,
      items: [],
    });

    service.toastConfig$.subscribe((config) => {
      expect(config).toEqual(configMock);
    });
  });

  it('initDownloadNotifications should call appropriate methods', () => {
    const isUserAuthenticated = false;

    const browserNotSupportedSpy = jest.spyOn(service, 'initBrowserNotSupportNotification');
    const downloadFailedSpy = jest.spyOn(service, 'initDownloadFilesFailedNotification');
    const downloadSuccessSpy = jest.spyOn(service, 'initDownloadFilesSuccessNotification');
    const addToDownloadsListSpy = jest.spyOn(service, 'initAddToDownloadsListNotification');

    service.initDownloadNotifications(isUserAuthenticated);

    expect(browserNotSupportedSpy).toHaveBeenCalled();
    expect(downloadFailedSpy).toHaveBeenCalled();
    expect(downloadSuccessSpy).toHaveBeenCalled();
    expect(addToDownloadsListSpy).toHaveBeenCalled();
  });

  it('should unsubscribe on destroy', () => {
    const unsubscribeSpy = jest.spyOn(service['unsubscribe$'], 'next');
    const toastConfigSpy = jest.spyOn(service['toastConfigSubject'], 'next');
    const productIdsSpy = jest.spyOn(service['productIdsSubject'], 'next');

    service.destroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
    expect(toastConfigSpy).toHaveBeenCalled();
    expect(productIdsSpy).toHaveBeenCalled();
  });
});
