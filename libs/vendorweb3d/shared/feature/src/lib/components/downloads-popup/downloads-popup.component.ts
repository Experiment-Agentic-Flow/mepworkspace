import { Component, OnDestroy, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade, getDownloadHistoryLoading } from '@hcworkspace/vendorweb3d/search/data-access';
import { DownloadFilesService } from '../../services/download-files/download-files.service';
import { PopupControlService } from '../../services/popup/popup-control.service';
import {
  ActionType,
  DownloadHistory,
  DownloadsPopupContentType,
  PopupType,
  ProductDetailsFile,
  ToastConfig,
} from '@hcworkspace/vendorweb3d/shared/model';
import { filter, Observable, Subject, takeUntil } from 'rxjs';
import { ToastControlService } from '../../services/toast-control/toast-control.service';
import { Store } from '@ngrx/store';

@Component({
  selector: 'mep-downloads-popup',
  templateUrl: './downloads-popup.component.html',
  styleUrls: ['./downloads-popup.component.scss'],
})
export class DownloadsPopupComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  showPopup$: Observable<boolean>;
  selectedFiles: ProductDetailsFile[] = [];
  addedFiles: ProductDetailsFile[] = [];
  downloadListFiles: ProductDetailsFile[] = [];
  selectedFileId: string | undefined;
  historyFiles: DownloadHistory[] = [];
  updatedHistoryFilesCount: number = 0;
  toastFilesCount: number = 0;
  isToastVisible: boolean = false;
  currentContentType: DownloadsPopupContentType = DownloadsPopupContentType.DownloadList;
  contentType = DownloadsPopupContentType;
  popupConfig = {
    class: 'popup',
    width: '700px',
    height: '',
    popupPosition: {
      my: 'right top',
      at: 'right top',
      offset: '0 65',
    },
    titleClass: '',
    contentClass: '',
  };
  currentPage: number = 1;
  isDownloading: boolean = false;
  downloading$: Observable<boolean>;
  toastConfig: ToastConfig;
  showToastNotification: boolean = false;
  historyLoading$: Observable<boolean>;
  hideRoutePopup: boolean;

  tabs = [
    {
      id: DownloadsPopupContentType.DownloadList,
      text: 'Download List',
      icon: '/assets/images/icons/downloadable-list-icon.svg',
    },
    {
      id: DownloadsPopupContentType.DownloadHistory,
      text: 'History',
      icon: '/assets/images/icons/download-history-icon.svg',
    },
  ];

  selectedTabIndex: number = DownloadsPopupContentType.DownloadList;

  constructor(
    private popupControlService: PopupControlService,
    private searchFacade: Vendorweb3dSearchFacade,
    private fileDownloadService: DownloadFilesService,
    private toastControlService: ToastControlService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.historyLoading$ = this.store.select(getDownloadHistoryLoading);
    this.initializeDownloadCSV();
    this.loadDownloadHistory();
    this.initializeDownloadFiles();
    this.initializeDownloadProcess();
    this.subscribeToHideRoutePopup();
    this.downloading$ = this.fileDownloadService.downloading;
    this.fileDownloadService.openHistoryTab
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((historyTab) => historyTab)
      )
      .subscribe(() => {
        this.selectedTabIndex = DownloadsPopupContentType.DownloadHistory;
        this.currentContentType = DownloadsPopupContentType.DownloadHistory;
      });
  }

  get showActions(): boolean {
    return (
      (this.currentContentType === this.contentType.DownloadHistory && !!this.selectedFiles.length) ||
      (this.currentContentType === this.contentType.DownloadList && !!this.downloadListFiles.length)
    );
  }

  deleteFile(fileId: string): void {
    this.searchFacade.removeDownload(fileId);
  }

  clearDownloads(): void {
    this.searchFacade.clearDownloadsList();
  }

  onTabSelect(event: any): void {
    this.currentContentType =
      event.itemIndex === 0 ? DownloadsPopupContentType.DownloadList : DownloadsPopupContentType.DownloadHistory;
    this.resetPopupState();
  }

  closePopup(): void {
    this.popupControlService.switchPopup(false, PopupType.Downloads);
    this.selectedTabIndex = 0;
    this.currentContentType = DownloadsPopupContentType.DownloadList;
    this.resetPopupState();
    this.fileDownloadService.openHistoryTab.next(false);
  }

  setSelectedFiles(files: ProductDetailsFile[]): void {
    this.selectedFileId = null;
    this.selectedFiles = files;
  }

  downloadCSV(): void {
    this.searchFacade.downloadCSV();
  }

  addSelectedFilesToDownloadList(): void {
    if (this.selectedFiles.length) {
      this.setupToastConfig(ActionType.AddToDownload);
      this.addedFiles = this.selectedFiles;
      this.toastFilesCount = this.addedFiles.length;
      this.displayToastNotification();
      this.searchFacade.addDownloads(this.selectedFiles);
      this.selectedFiles = [];
      this.fileDownloadService.clearFilesSelection.next(true);
    }
  }

  addFilesToDownloadList(selectedFileId: string | undefined): void {
    this.selectedFileId = selectedFileId;
    const filesToDownload = this.historyFiles.filter((file) => file.id === selectedFileId);
    this.setupToastConfig(ActionType.AddToDownload);
    this.displayToastNotification();
    this.searchFacade.addDownloads(filesToDownload);
  }

  private setupToastConfig(actionType: ActionType): void {
    const downloadCount = this.calculateDownloadFileCount();
    this.toastConfig = this.toastControlService.getSuccessToastConfig(actionType, downloadCount, '700px', true);
  }

  private calculateDownloadFileCount(): number {
    return this.selectedFileId ? 1 : this.selectedFiles.length;
  }

  openDownloadList(): void {
    this.selectedTabIndex = 0;
    this.currentContentType = DownloadsPopupContentType.DownloadList;
    this.resetPopupState();
  }

  openDownloadHistory(): void {
    this.selectedTabIndex = 1;
    this.currentContentType = DownloadsPopupContentType.DownloadHistory;
    this.resetPopupState();
  }

  resetPopupState(): void {
    this.selectedFiles = [];
    this.isToastVisible = false;
  }

  initializeDownloadFiles(): void {
    this.searchFacade.downloadsList$.pipe(takeUntil(this.unsubscribe$)).subscribe((files) => {
      this.downloadListFiles = files;
    });
  }

  initializeDownloadCSV(): void {
    this.searchFacade.clearDownloadCSV();
    this.searchFacade.downloadCSV$.pipe(takeUntil(this.unsubscribe$)).subscribe((link) => {
      if (link) {
        this.fileDownloadService.saveCSV(link);
      }
    });
  }

  private initializeDownloadProcess(): void {
    this.fileDownloadService.downloadFilesInit.next(false);
    this.fileDownloadService.downloadFilesInit.pipe(takeUntil(this.unsubscribe$)).subscribe((initDownload) => {
      if (initDownload) {
        this.fileDownloadService.initDownloadFiles(this.getFilesToDownload());
      }
    });
    this.handleDownloadSuccess();
    this.handleDownloadFailure();
    this.handleBrowserNotSupportedError();
  }

  private subscribeToHideRoutePopup(): void {
    this.popupControlService.hideRoutePopup.pipe(takeUntil(this.unsubscribe$)).subscribe((hideRoutePopup) => {
      this.hideRoutePopup = hideRoutePopup;
    });
  }

  private handleDownloadSuccess(): void {
    this.fileDownloadService.downloadFilesSuccess
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((productIds: string[]) => {
        if (productIds.length) {
          this.toastFilesCount = productIds.length;
          this.updateDownloadListFiles(productIds);
          this.showSuccessToastNotification(productIds.length);
          this.updateDownloadHistory();
        }
      });
  }

  updateDownloadHistory(): void {
    this.historyFiles = [];
    this.searchFacade.clearDownloadsHistory();
    this.searchFacade.loadDownloadHistory(100, this.currentPage);
  }

  private updateDownloadListFiles(productIds: string[]): void {
    const remainingDownloadListFiles = this.downloadListFiles.filter((file) => !productIds.includes(file.id));
    if (remainingDownloadListFiles.length > 0) {
      this.searchFacade.clearDownloadsList();
      this.searchFacade.addDownloads(remainingDownloadListFiles);
    } else {
      this.searchFacade.clearDownloadsList();
    }
  }

  private showSuccessToastNotification(downloadCount: number): void {
    this.toastConfig = this.toastControlService.getSuccessToastConfig(
      ActionType.Download,
      downloadCount,
      '700px',
      true
    );
    this.displayToastNotification();
  }

  private handleDownloadFailure(): void {
    this.fileDownloadService.downloadFilesFailed.pipe(takeUntil(this.unsubscribe$)).subscribe((failedProductIds) => {
      if (failedProductIds.length) {
        this.toastConfig = this.toastControlService.getFailedToastConfig(failedProductIds.length, '700px');
        this.displayToastNotification();
      }
    });
  }

  private handleBrowserNotSupportedError(): void {
    this.fileDownloadService.browserNotSupportError$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.toastConfig = this.toastControlService.getBrowserNotSupportToastConfig('700px');
      this.displayToastNotification();
    });
  }

  private displayToastNotification(): void {
    this.showToastNotification = true;
    /* istanbul ignore next */
    setTimeout(() => {
      this.showToastNotification = false;
    }, 6000);
  }

  initiateFileDownload(fileId: string | undefined = undefined): void {
    this.selectedFileId = fileId;
    if (!this.hideRoutePopup) {
      this.popupControlService.switchPopup(true, PopupType.RouteFolder);
    } else {
      this.fileDownloadService.downloadFilesInit.next(true);
    }
  }

  private getFilesToDownload(): ProductDetailsFile[] {
    return this.selectedFileId
      ? this.downloadListFiles.filter((file) => file.id === this.selectedFileId)
      : this.downloadListFiles;
  }

  private loadDownloadHistory(): void {
    this.searchFacade.loadDownloadHistory(100, this.currentPage);
    this.searchFacade.downloadHistoryList$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((files) => !!files.items.length)
      )
      .subscribe((downloadHistory) => {
        const mappedHistory = downloadHistory.items.map((download) => ({
          ...download,
          id: download.productId + download.fileType,
        }));
        this.updatedHistoryFilesCount = downloadHistory.items.filter((item) => item.isUpdateAvailable).length;
        this.historyFiles.push(...mappedHistory);
      });
  }

  cancelDownload(): void {
    this.fileDownloadService.stopDownloading();
  }

  ngOnDestroy(): void {
    this.fileDownloadService.resetObservables();
    this.unsubscribe$.next();
  }
}
