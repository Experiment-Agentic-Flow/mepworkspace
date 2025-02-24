import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { DownloadNotificationsService } from './download-notifications.service';
import { DownloadScreenType } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadFilesService, ToastControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

describe('DownloadNotificationsService', () => {
  let service: DownloadNotificationsService;
  let toastControlService: jest.Mocked<ToastControlService>;
  let downloadFilesService: jest.Mocked<DownloadFilesService>;
  let downloadFilesFacade: jest.Mocked<Vendorweb3dDownloadFilesFacade>;

  beforeEach(() => {
    toastControlService = {
      getFailedToastConfig: jest.fn(),
      getSuccessToastConfig: jest.fn(),
      getBrowserNotSupportToastConfig: jest.fn(),
    } as any;

    downloadFilesService = {
      downloadFilesFailed: new Subject(),
      downloadFilesSuccess: new Subject(),
      browserNotSupportError: new Subject(),
    } as any;

    downloadFilesFacade = {
      downloadsList$: new BehaviorSubject<any>({ screenType: null, addedItemsCount: 0 }),
    } as any;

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

  it('initDownloadFilesFailedNotification should trigger failed download notification', () => {
    const configMock = { message: 'Download failed' } as any;
    toastControlService.getFailedToastConfig.mockReturnValue(configMock);

    service.initDownloadFilesFailedNotification();
    downloadFilesService.downloadFilesFailed.next({
      screenType: DownloadScreenType.ProductView,
      ids: [1, 2, 3] as any,
    });

    service.toastConfig$.subscribe((config) => {
      expect(config).toEqual(configMock);
    });
  });

  it('initDownloadFilesSuccessNotification should trigger success download notification', () => {
    const isUserAuthenticated = true;
    const configMock = { message: 'Download successful' } as any;
    toastControlService.getSuccessToastConfig.mockReturnValue(configMock);

    service.initDownloadFilesSuccessNotification(isUserAuthenticated);
    downloadFilesService.downloadFilesSuccess.next({
      screenType: DownloadScreenType.ProductView,
      ids: [1, 2, 3] as any,
    });

    service.toastConfig$.subscribe((config) => {
      expect(config).toEqual(configMock);
    });
  });

  it('initBrowserNotSupportNotification should trigger browser not supported notification', () => {
    const configMock = { message: 'Browser not supported' } as any;
    toastControlService.getBrowserNotSupportToastConfig.mockReturnValue(configMock);

    service.initBrowserNotSupportNotification();
    downloadFilesService.browserNotSupportError.next(DownloadScreenType.ProductView);

    service.toastConfig$.subscribe((config) => {
      expect(config).toEqual(configMock);
    });
  });

  it('initAddToDownloadsListNotification should trigger add to downloads list notification', () => {
    const isUserAuthenticated = true;
    const configMock = { message: 'Added to download list' } as any;
    toastControlService.getSuccessToastConfig.mockReturnValue(configMock);

    service.initAddToDownloadsListNotification(isUserAuthenticated);
    downloadFilesFacade.downloadsList$['next']({ screenType: DownloadScreenType.ProductView, addedItemsCount: 2 });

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
    const actionTypeSpy = jest.spyOn(service['actionTypeSubject'], 'next');

    service.destroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
    expect(toastConfigSpy).toHaveBeenCalled();
    expect(actionTypeSpy).toHaveBeenCalled();
  });
});
