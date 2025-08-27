import { Component, ElementRef, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DownloadFilesService } from '../../services/download-files/download-files.service';
import { PopupControlService } from '../../services/popup/popup-control.service';
import {
  ActionType,
  DownloadFilesData,
  DownloadHistory,
  DownloadScreenType,
  DownloadsPopupContentType,
  DownloadState,
  PopupType,
  ProductDetailsFile,
  ToastConfig,
} from '@hcworkspace/vendorweb3d/shared/model';
import { filter, first, Observable, Subject, takeUntil } from 'rxjs';
import { ToastControlService } from '../../services/toast-control/toast-control.service';
import { Store } from '@ngrx/store';
import {
  Vendorweb3dDownloadFilesFacade,
  getDownloadHistoryLoading,
  getIsReportIssueSuccess,
  Vendorweb3dFittingIssuesFacade,
} from '@hcworkspace/vendorweb3d/shared/data-access';
import { ItemClickEvent } from 'devextreme/ui/tabs';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';

@Component({
  selector: 'mep-downloads-popup',
  templateUrl: './downloads-popup.component.html',
  styleUrls: ['./downloads-popup.component.scss'],
  standalone: false,
})
export class DownloadsPopupComponent implements OnInit, OnDestroy {
  private readonly downloadHistoryPageSize = 10000;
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
    width: '720px',
    height: '',
    popupPosition: {
      my: 'right top',
      at: 'right top',
      offset: '0 65',
    },
    titleClass: '',
    contentClass: '',
    enableBodyScroll: false,
  };
  currentPage: number = 1;
  isDownloading: boolean = false;
  downloading: boolean;
  downloadProgressPercent: number;
  isDownloadingSingleFile: boolean;
  isCancelingDownload: boolean;
  isDownloadingCsv: boolean;
  toastConfig: ToastConfig;
  showToastNotification: boolean = false;
  historyLoading$: Observable<boolean>;
  hideRoutePopup: boolean;
  isBasicTreeStructure: boolean = false;
  previousDownloadsListLength: number;
  currentDownloadsListLength: number;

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
    private downloadFilesFacade: Vendorweb3dDownloadFilesFacade,
    private fittingIssuesFacade: Vendorweb3dFittingIssuesFacade,
    private searchFacade: Vendorweb3dSearchFacade,
    private fileDownloadService: DownloadFilesService,
    private toastControlService: ToastControlService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.historyLoading$ = this.store.select(getDownloadHistoryLoading);

    this.subscribeToToggleTreeViewBasicStructure();
    this.initializeDownloadCSV();
    this.loadDownloadHistory();
    this.initializeDownloadFiles();
    this.initializeDownloadProcess();
    this.subscribeToHideRoutePopup();
    this.subscribeToRoutePopupDoNotShow();
    this.subscribeToDownloading();
    this.subscribeToFittingIssueRequest();
    this.fileDownloadService.openHistoryTab
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((historyTab) => historyTab)
      )
      .subscribe(() => {
        this.selectedTabIndex = DownloadsPopupContentType.DownloadHistory;
        this.currentContentType = DownloadsPopupContentType.DownloadHistory;
      });
    this.fileDownloadService.checkDownloadingProgress(DownloadScreenType.DownloadPopup);
  }

  get showActions(): boolean {
    return (
      (this.currentContentType === this.contentType.DownloadHistory && !!this.selectedFiles.length) ||
      (this.currentContentType === this.contentType.DownloadList && !!this.downloadListFiles.length)
    );
  }

  deleteFile(fileId: string): void {
    this.downloadFilesFacade.removeDownload(fileId);
  }

  clearDownloads(): void {
    this.downloadFilesFacade.clearDownloadsList();
  }

  onTabSelect(event: ItemClickEvent): void {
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
    this.downloadFilesFacade.clearDownloadCSV();
    this.downloadFilesFacade.downloadCSV();
    this.isDownloadingCsv = true;
  }

  addSelectedFilesToDownloadList(): void {
    if (this.selectedFiles.length) {
      this.addedFiles = this.selectedFiles;
      this.toastFilesCount = this.addedFiles.length;


      this.downloadFilesFacade.downloadsList$.pipe(first()).subscribe((downloadsList) => {
        this.previousDownloadsListLength = downloadsList.items.length;
      });
      this.downloadFilesFacade.addDownloads(
        this.selectedFiles,
        DownloadScreenType.DownloadPopup,
        this.previousDownloadsListLength
      );
      this.downloadFilesFacade.downloadsList$.pipe(first()).subscribe((downloadsList) => {
        this.currentDownloadsListLength = downloadsList.items.length;
      });
      this.setupToastConfig(ActionType.AddToDownload);
      this.displayToastNotification();
      this.selectedFiles = [];
      this.fileDownloadService.clearFilesSelection.next(true);
    }
  }

  addFilesToDownloadList(selectedFileId: string | undefined): void {
    this.selectedFileId = selectedFileId;
    const filesToDownload = this.historyFiles.filter((file) => file.id === selectedFileId);
    this.downloadFilesFacade.downloadsList$.pipe(first()).subscribe((downloadsList) => {
      this.previousDownloadsListLength = downloadsList.items.length;
    });
    this.downloadFilesFacade.addDownloads(
      filesToDownload,
      DownloadScreenType.DownloadPopup,
      this.previousDownloadsListLength
    );
    this.downloadFilesFacade.downloadsList$.pipe(first()).subscribe((downloadsList) => {
      this.currentDownloadsListLength = downloadsList.items.length;
    });
    this.setupToastConfig(ActionType.AddToDownload);
    this.displayToastNotification();
    this.selectedFileId = null;
  }

  cancelDownload(): void {
    this.fileDownloadService.cancelDownload(DownloadScreenType.DownloadPopup);
  }

  showToastNotificationChange(showToastNotification: boolean): void {
    this.showToastNotification = showToastNotification;
  }

  initiateFileDownload(fileId: string | undefined = undefined): void {
    if (this.fileDownloadService.isDownloadInProgress()) {
      this.popupControlService.switchPopup(true, PopupType.DownloadInProgress);
      return;
    }

    this.selectedFileId = fileId;

    if (!this.hideRoutePopup) {
      this.popupControlService.switchPopup(true, PopupType.RouteFolder, DownloadScreenType.DownloadPopup);
    } else {
      this.fileDownloadService.downloadFilesInit.next({
        screenType: DownloadScreenType.DownloadPopup,
        initDownload: true,
      });
    }
  }

  updateDownloadHistory(): void {
    this.historyFiles = [];
    this.downloadFilesFacade.clearDownloadsHistory();
    this.downloadFilesFacade.loadDownloadHistory(this.downloadHistoryPageSize, this.currentPage);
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

  openRequestStatus(): void {
    this.switchPopups();
  }

  resetPopupState(): void {
    this.selectedFiles = [];
    this.isToastVisible = false;
  }

  initializeDownloadFiles(): void {
    this.downloadFilesFacade.downloadsList$.pipe(takeUntil(this.unsubscribe$)).subscribe((downloadsList) => {
      this.downloadListFiles = downloadsList.items || [];
    });
  }

  initializeDownloadCSV(): void {
    this.downloadFilesFacade.downloadCSVFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isDownloadingCsv = false;
      this.downloadFilesFacade.clearDownloadCSV();
    });

    this.downloadFilesFacade.downloadCSV$.pipe(takeUntil(this.unsubscribe$)).subscribe((content) => {
      if (content) {
        if (this.isDownloadingCsv) {
          this.isDownloadingCsv = false;
          this.fileDownloadService.saveCSV(content);
        }
        this.downloadFilesFacade.clearDownloadCSV();
      }
    });
  }

  openReportFittingIssuesPopup(selectedFileId: string | undefined): void {
    this.popupControlService.switchPopup(true, PopupType.ReportFittingIssues);
    const selectedFile = this.historyFiles.find((file) => file.id === selectedFileId);
    this.fittingIssuesFacade.reportFittingIssueProductInfo(
      selectedFile.productId,
      selectedFile.fileType,
      selectedFile.fileName,
      selectedFile.applicationVersion
    );
  }

  private subscribeToToggleTreeViewBasicStructure(): void {
    this.searchFacade.toggleTreeViewBasicStructure$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isBasicTreeStructure) => {
        this.isBasicTreeStructure = isBasicTreeStructure;
      });
  }

  private initializeDownloadProcess(): void {
    this.fileDownloadService.downloadFilesInit.next({
      screenType: DownloadScreenType.DownloadPopup,
      initDownload: false,
    });
    this.fileDownloadService.downloadFilesInit
      .pipe(
        filter((downloadInitState) => downloadInitState.screenType === DownloadScreenType.DownloadPopup),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((downloadInitState) => {
        if (downloadInitState.initDownload) {
          this.fileDownloadService.initDownloadFiles(
            this.getFilesToDownload(),
            DownloadScreenType.DownloadPopup,
            this.isBasicTreeStructure
          );
        }
      });
    this.handleDownloadSuccess();
    this.handleDownloadFailure();
    this.handleBrowserNotSupportedError();
  }

  private setupToastConfig(
    actionType: ActionType,
  ): void {
    const downloadCount = this.calculateDownloadFileCount();
    console.log(this.toastFilesCount, 'toastFilesCount');
    this.toastConfig = this.toastControlService.getSuccessToastConfig(
      actionType,
      downloadCount,
      '720px',
      true,
      this.previousDownloadsListLength,
      this.currentDownloadsListLength
    );
  }

  private calculateDownloadFileCount(): number {
    return this.selectedFileId ? 1 : this.selectedFiles.length;
  }

  private subscribeToHideRoutePopup(): void {
    this.popupControlService.hideRoutePopup.pipe(takeUntil(this.unsubscribe$)).subscribe((hideRoutePopup) => {
      this.hideRoutePopup = hideRoutePopup;
    });
  }

  private subscribeToRoutePopupDoNotShow(): void {
    this.downloadFilesFacade.routePopupDoNotShow$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((routePopupDoNotShow) => {
        this.hideRoutePopup = routePopupDoNotShow;
      });
  }

  private handleDownloadSuccess(): void {
    this.fileDownloadService.downloadFilesSuccess
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.DownloadPopup),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((downloadFilesData: DownloadFilesData) => {
        if (downloadFilesData.filesIds.length) {
          const productIds = downloadFilesData.filesIds;
          this.toastFilesCount = productIds.length;
          this.showSuccessToastNotification(productIds.length);
          this.updateDownloadHistory();
        }
      });
  }

  private showSuccessToastNotification(downloadCount: number): void {
    this.toastConfig = this.toastControlService.getSuccessToastConfig(
      ActionType.Download,
      downloadCount,
      '720px',
      true
    );
    this.displayToastNotification();
  }

  private handleDownloadFailure(): void {
    this.fileDownloadService.downloadFilesFailed
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.DownloadPopup),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((downloadFilesData: DownloadFilesData) => {
        this.toastConfig = this.toastControlService.getFailedToastConfig(
          downloadFilesData.filesIds.length,
          downloadFilesData.message,
          '720px'
        );
        this.displayToastNotification();
      });
  }

  private handleBrowserNotSupportedError(): void {
    this.fileDownloadService.browserNotSupportError
      .pipe(
        filter((screen) => screen === DownloadScreenType.DownloadPopup),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.toastConfig = this.toastControlService.getBrowserNotSupportToastConfig('720px');
        this.displayToastNotification();
      });
  }

  private displayToastNotification(): void {
    this.showToastNotification = true;
  }

  private getFilesToDownload(): ProductDetailsFile[] {
    return this.selectedFileId
      ? this.downloadListFiles.filter((file) => file.id === this.selectedFileId)
      : this.selectedFiles;
  }

  private loadDownloadHistory(): void {
    this.downloadFilesFacade.loadDownloadHistory(this.downloadHistoryPageSize, this.currentPage);
    this.downloadFilesFacade.downloadHistoryList$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((files) => !!files.items.length)
      )
      .subscribe((downloadHistory) => {
        const mappedHistory = downloadHistory.items.map((download) => ({
          ...download,
          id: download.productId + download.fileType + (download.applicationVersion ?? ''),
        }));
        this.updatedHistoryFilesCount = downloadHistory.items.filter((item) => item.isUpdateAvailable).length;
        this.historyFiles.push(...mappedHistory);
      });
  }

  private subscribeToDownloading(): void {
    this.fileDownloadService.downloading
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.DownloadPopup),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((downloadState: DownloadState) => {
        this.isDownloading = downloadState.isDownloading;
        this.isDownloadingSingleFile = downloadState.isDownloadingSingleFile;
        this.isCancelingDownload = downloadState.isCancelingDownload;
        this.downloadProgressPercent = downloadState.progressPercent;
      });
  }

  private subscribeToFittingIssueRequest(): void {
    this.store.select(getIsReportIssueSuccess).subscribe((isSuccess) => {
      if (isSuccess) {
        this.popupControlService.switchPopup(false, PopupType.ReportFittingIssues);
        this.toastConfig = this.toastControlService.getSuccessToastConfig(
          ActionType.ReportFittingIssue,
          null,
          '720px',
          true
        );
        this.displayToastNotification();
      }
    });
  }

  private switchPopups(): void {
    this.popupControlService.switchPopup(false, PopupType.Downloads);
    this.popupControlService.switchPopup(true, PopupType.RequestStatus);
  }

  ngOnDestroy(): void {
    this.fileDownloadService.resetObservables();
    this.unsubscribe$.next();
  }
}
