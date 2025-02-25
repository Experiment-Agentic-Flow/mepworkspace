import { Injectable } from '@angular/core';
import { BehaviorSubject, filter, map, skip, Subject, takeUntil } from 'rxjs';
import { ActionType, DownloadFilesData, DownloadScreenType, ToastConfig } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadFilesService, ToastControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

@Injectable({
  providedIn: 'root',
})
export class DownloadNotificationsService {
  toastConfigSubject = new BehaviorSubject<ToastConfig | null>(null);
  toastConfig$ = this.toastConfigSubject.asObservable();
  actionTypeSubject = new BehaviorSubject<string | null>(null);
  actionType$ = this.actionTypeSubject.asObservable();

  private unsubscribe$ = new Subject<void>();

  constructor(
    private toastControlService: ToastControlService,
    private downloadFilesService: DownloadFilesService,
    private downloadFilesFacade: Vendorweb3dDownloadFilesFacade
  ) {}

  initDownloadFilesFailedNotification(): void {
    this.downloadFilesService.downloadFilesFailed
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.ProductView),
        takeUntil(this.unsubscribe$),
        map((downloadFilesData: DownloadFilesData) => {
          if (downloadFilesData.ids.length) {
            return this.toastControlService.getFailedToastConfig(downloadFilesData.ids.length, '560px');
          }
        })
      )
      .subscribe((config: ToastConfig): void => {
        if (config) {
          this.toastConfigSubject.next(config);
          this.actionTypeSubject.next(null);
        }
      });
  }

  initDownloadFilesSuccessNotification(isUserAuthenticated: boolean): void {
    this.downloadFilesService.downloadFilesSuccess
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.ProductView),
        takeUntil(this.unsubscribe$),
        map((downloadFilesData: DownloadFilesData) => {
          if (downloadFilesData.ids.length) {
            return this.toastControlService.getSuccessToastConfig(
              ActionType.Download,
              downloadFilesData.ids.length,
              '560px',
              isUserAuthenticated
            );
          }
        })
      )
      .subscribe((config: ToastConfig): void => {
        if (config) {
          this.toastConfigSubject.next(config);
          this.actionTypeSubject.next(ActionType.Download);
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
          this.actionTypeSubject.next(null);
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
            isUserAuthenticated
          );
        })
      )
      .subscribe((config: ToastConfig): void => {
        if (config) {
          this.toastConfigSubject.next(config);
          this.actionTypeSubject.next(ActionType.AddToDownload);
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
    this.actionTypeSubject.next(null);
  }
}
