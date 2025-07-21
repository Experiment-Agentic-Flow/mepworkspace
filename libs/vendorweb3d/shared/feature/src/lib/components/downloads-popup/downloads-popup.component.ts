import { Component, ElementRef, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DownloadFilesService } from '../../services/download-files/download-files.service';
import { PopupControlService } from '../../services/popup/popup-control.service';
import {
  ActionType,
  AltchaState,
  DownloadFilesData,
  DownloadHistory,
  DownloadScreenType,
  DownloadsPopupContentType,
  DownloadState,
  PopupType,
  ProductDetailsFile,
  ToastConfig,
} from '@hcworkspace/vendorweb3d/shared/model';
import { filter, map, Observable, Subject, takeUntil } from 'rxjs';
import { ToastControlService } from '../../services/toast-control/toast-control.service';
import { Store } from '@ngrx/store';
import {
  Vendorweb3dDownloadFilesFacade,
  getDownloadHistoryLoading,
  ChallengeService,
  getIsReportIssueSuccess,
  Vendorweb3dFittingIssuesFacade,
} from '@hcworkspace/vendorweb3d/shared/data-access';
import { ItemClickEvent } from 'devextreme/ui/tabs';
import { AltchaVerificationService } from '../../services/altcha-verification/altcha-verification.service';

@Component({
  selector: 'mep-downloads-popup',
  templateUrl: './downloads-popup.component.html',
  styleUrls: ['./downloads-popup.component.scss'],
  standalone: false,
})
export class DownloadsPopupComponent implements OnInit, OnDestroy {
  @ViewChild('altchaWidget') altchaWidget: ElementRef;
  @Input() isBasicTreeStucture: boolean;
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
  toastConfig: ToastConfig;
  showToastNotification: boolean = false;
  historyLoading$: Observable<boolean>;
  hideRoutePopup: boolean;
  challengeUrl: string;
  isAltchaStatusVisible$: Observable<boolean>;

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
    private fileDownloadService: DownloadFilesService,
    private toastControlService: ToastControlService,
    private store: Store,
    private challengeService: ChallengeService,
    private altchaVerificationService: AltchaVerificationService
  ) {}

  ngOnInit(): void {
    this.historyLoading$ = this.store.select(getDownloadHistoryLoading);
    this.challengeUrl = this.challengeService.getChallengeUrl();
    this.isAltchaStatusVisible$ = this.altchaVerificationService.altchaStatusVisibility.pipe(
      filter(
        (altchaStatusVisibility) =>
          altchaStatusVisibility.screenType === DownloadScreenType.DownloadPopup || !altchaStatusVisibility.screenType
      ),
      map((altchaStatusVisibility) => altchaStatusVisibility.isVisible)
    );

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
    this.downloadFilesFacade.downloadCSV();
  }

  addSelectedFilesToDownloadList(): void {
    if (this.selectedFiles.length) {
      this.setupToastConfig(ActionType.AddToDownload);
      this.addedFiles = this.selectedFiles;
      this.toastFilesCount = this.addedFiles.length;
      this.displayToastNotification();
      this.downloadFilesFacade.addDownloads(this.selectedFiles, DownloadScreenType.DownloadPopup);
      this.selectedFiles = [];
      this.fileDownloadService.clearFilesSelection.next(true);
    }
  }

  addFilesToDownloadList(selectedFileId: string | undefined): void {
    this.selectedFileId = selectedFileId;
    const filesToDownload = this.historyFiles.filter((file) => file.id === selectedFileId);
    this.setupToastConfig(ActionType.AddToDownload);
    this.displayToastNotification();
    this.downloadFilesFacade.addDownloads(filesToDownload, DownloadScreenType.DownloadPopup);
  }

  cancelDownload(): void {
    this.fileDownloadService.cancelDownload(DownloadScreenType.DownloadPopup);
  }

  showToastNotificationChange(showToastNotification: boolean): void {
    this.showToastNotification = showToastNotification;
  }

   initiateFileDownload(fileId: string | undefined = undefined): void {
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

  onAltchaComplete(event: CustomEvent): void {
    this.altchaVerificationService.setStatus(event?.detail?.state);
    const eventState = event?.detail?.state;
    if (eventState=== AltchaState.VERIFIED) {
      this.fileDownloadService.challenge.next(event.detail.payload);
    }

    if (eventState === AltchaState.VERIFIED || eventState === AltchaState.UNVERIFIED) {
      const element = this.altchaWidget.nativeElement;
      element.reset();
    }
  }

  updateDownloadHistory(): void {
    this.historyFiles = [];
    this.downloadFilesFacade.clearDownloadsHistory();
    this.downloadFilesFacade.loadDownloadHistory(100, this.currentPage);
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
    this.downloadFilesFacade.clearDownloadCSV();
    this.downloadFilesFacade.downloadCSV$.pipe(takeUntil(this.unsubscribe$)).subscribe((link) => {
      if (link) {
        this.fileDownloadService.saveCSV(link);
      }
    });
  }

  openReportFittingIssuesPopup(selectedFileId: string | undefined): void {
    this.popupControlService.switchPopup(true, PopupType.ReportFittingIssues);
    const selectedFile = this.historyFiles.find((file) => file.id === selectedFileId);
    this.fittingIssuesFacade.reportFittingIssueProductInfo(selectedFile.productId, selectedFile.fileType,
      selectedFile.fileName, selectedFile.applicationVersion);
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
            this.altchaWidget,
            this.isBasicTreeStucture
          );
        }
      });
    this.handleDownloadSuccess();
    this.handleDownloadFailure();
    this.handleBrowserNotSupportedError();
  }

  private setupToastConfig(actionType: ActionType): void {
    const downloadCount = this.calculateDownloadFileCount();
    this.toastConfig = this.toastControlService.getSuccessToastConfig(actionType, downloadCount, '720px', true);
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
    this.downloadFilesFacade.routePopupDoNotShow$.pipe(takeUntil(this.unsubscribe$)).subscribe((routePopupDoNotShow) => {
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
          this.updateDownloadListFiles(productIds);
          this.showSuccessToastNotification(productIds.length);
          this.updateDownloadHistory();
        }
      });
  }

  private updateDownloadListFiles(productIds: string[]): void {
    const remainingDownloadListFiles = this.downloadListFiles.filter((file) => !productIds.includes(file.id));
    if (remainingDownloadListFiles.length > 0) {
      this.downloadFilesFacade.clearDownloadsList();
      this.downloadFilesFacade.addDownloads(remainingDownloadListFiles, DownloadScreenType.DownloadPopup);
    } else {
      this.downloadFilesFacade.clearDownloadsList();
    }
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
        if (downloadFilesData.filesIds.length) {
          this.toastConfig = this.toastControlService.getFailedToastConfig(downloadFilesData.filesIds.length, '720px');
          this.displayToastNotification();
        }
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
    this.downloadFilesFacade.loadDownloadHistory(100, this.currentPage);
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
