import { Injectable } from '@angular/core';
import { BehaviorSubject, filter, map, skip, Subject, takeUntil } from 'rxjs';
import { ActionType, DownloadFilesData, DownloadScreenType, ToastConfig } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadFilesService, ToastControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

@Injectable({
  providedIn: 'root',
})
export class DownloadNotificationsService {
  toastConfigSubject = new BehaviorSubject<ToastConfig>(null);
  toastConfig$ = this.toastConfigSubject.asObservable();
  productIdsSubject = new BehaviorSubject<number[]>(null);
  productIds$ = this.productIdsSubject.asObservable();

  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private readonly toastControlService: ToastControlService,
    private readonly downloadFilesService: DownloadFilesService,
    private readonly downloadFilesFacade: Vendorweb3dDownloadFilesFacade
  ) {}

  initDownloadFilesFailedNotification(): void {
    this.downloadFilesService.downloadFilesFailed
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.ProductView),
        takeUntil(this.unsubscribe$),
        map((downloadFilesData: DownloadFilesData) => {
          return this.toastControlService.getFailedToastConfig(
            downloadFilesData.filesIds.length,
            downloadFilesData.message,
            '560px'
          );
        })
      )
      .subscribe((config: ToastConfig): void => {
        if (config) {
          this.toastConfigSubject.next(config);
        }
      });
  }

  initDownloadFilesSuccessNotification(isUserAuthenticated: boolean): void {
    this.downloadFilesService.downloadFilesSuccess
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.ProductView),
        takeUntil(this.unsubscribe$),
        map((downloadFilesData: DownloadFilesData) => {
          if (downloadFilesData.productsIds.length) {
            this.productIdsSubject.next(downloadFilesData.productsIds);
            return this.toastControlService.getSuccessToastConfig(
              ActionType.Download,
              downloadFilesData.filesIds.length,
              '560px',
              isUserAuthenticated
            );
          }
        })
      )
      .subscribe((config: ToastConfig): void => {
        if (config) {
          this.toastConfigSubject.next(config);
        }
      });
  }

  initBrowserNotSupportNotification(): void {
    this.downloadFilesService.browserNotSupportError
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((screen) => screen === DownloadScreenType.ProductView),
        map(() => this.toastControlService.getBrowserNotSupportToastConfig('650px'))
      )
      .subscribe((config: ToastConfig): void => {
        if (config) {
          this.toastConfigSubject.next(config);
        }
      });
  }

  initAddToDownloadsListNotification(isUserAuthenticated: boolean): void {
    this.downloadFilesFacade.downloadsList$
      .pipe(
        takeUntil(this.unsubscribe$),
        skip(1),
        filter(
          (downloadsList) =>
            downloadsList.screenType === DownloadScreenType.ProductView && !!downloadsList.addedItemsCount
        ),
        map((files) => {
          return this.toastControlService.getSuccessToastConfig(
            ActionType.AddToDownload,
            files.addedItemsCount,
            '560px',
            isUserAuthenticated,
            files.previousDownloadsListLength,
            files.items.length
          );
        })
      )
      .subscribe((config: ToastConfig): void => {
        if (config) {
          this.toastConfigSubject.next(config);
        }
      });
  }

  initDownloadNotifications(isUserAuthenticated: boolean): void {
    this.initBrowserNotSupportNotification();
    this.initDownloadFilesFailedNotification();
    this.initDownloadFilesSuccessNotification(isUserAuthenticated);
    this.initAddToDownloadsListNotification(isUserAuthenticated);
  }

  destroy(): void {
    this.unsubscribe$.next();
    this.toastConfigSubject.next(null);
    this.productIdsSubject.next([]);
  }
}
