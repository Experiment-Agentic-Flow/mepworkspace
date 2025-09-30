import { Component, OnInit } from '@angular/core';
import {
  getFailedToLoadUploads,
  getIsCancelled,
  getIsFileUploaded,
  getFailedToUploadFile,
  getIsFileUploading,
  getIsPaused,
  getIsResumed,
  getLastLoadedAt,
  getUploadedFileName,
  QuickAddsAssistantUploadsFacade,
  getSelectedResultUploadIds,
  getAnalyticsDownloadUrl,
  UploadsService,
  getAnalyticsGeneratingInProgress,
} from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import {
  ActionType,
  ToastConfig,
  UploadFile,
  UploadTypesTab,
  UploadTypesTabLabels,
} from '@hcworkspace/quick-adds-assistant/uploads/model';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { ToastControlService } from '../../services/toast-control/toast-control.service';

@Component({
  selector: 'mep-uploads',
  templateUrl: './uploads.component.html',
  styleUrls: ['./uploads.component.scss'],
  standalone: false,
})
export class UploadsComponent implements OnInit {
  private readonly unsubscribe$ = new Subject<void>();
  isFileUploading: boolean = false;
  uploads: UploadFile[];
  lastLoadedAt: Date;
  showToastNotification: boolean;
  toastConfig: ToastConfig;
  uploadedFileName: string;
  totalResultCount: number;
  loading: boolean;
  resultUploadIds: string[] = [];
  analyticsGeneratingInProgress: boolean = false;
  UploadTypesTab = UploadTypesTab;
  tabs = [
    {
      id: UploadTypesTab.Uploads,
      text: UploadTypesTabLabels[UploadTypesTab.Uploads],
    },
    {
      id: UploadTypesTab.Reports,
      text: UploadTypesTabLabels[UploadTypesTab.Reports],
    },
  ];

  selectedTabIndex: number = 0;
  allowMultiple = false;
  previousTabIndex: number = 0;

  constructor(
    private store: Store,
    private uploadsFacade: QuickAddsAssistantUploadsFacade,
    private toastControlService: ToastControlService,
    private uploadsService: UploadsService
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.subscribeToLastLoaded();
    this.subscribeToUploadedFileName();
    this.subscribeToFileUploading();
    this.subscribeToFileUploaded();
    this.subscribeToFailedToLoadUploads();
    this.subscribeToFailedToUploadFile();
    this.subscribeToPause();
    this.subscribeToCancel();
    this.subscribeToResume();
    this.subscribeToSelectedReports();
    this.subscribeToAnalyticsDownloadUrl();
    this.subscribeToGenerateAnalyticsInProgress();
  }

  private subscribeToLastLoaded(): void {
    this.store
      .select(getLastLoadedAt)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((lastLoadedAt) => {
        if (lastLoadedAt) {
          this.lastLoadedAt = lastLoadedAt;
        }
      });
  }

  private subscribeToFileUploading(): void {
    this.store
      .select(getIsFileUploading)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isFileUploading) => {
        if (isFileUploading) {
          this.toastConfig = this.toastControlService.getInfoToastConfig(ActionType.Uploading, this.uploadedFileName);
          this.showToastNotification = true;
        }
        this.isFileUploading = isFileUploading;
      });
  }

  private subscribeToPause(): void {
    this.store
      .select(getIsPaused)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isPaused) => {
        if (isPaused) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(ActionType.Paused, this.uploadedFileName);
          this.showToastNotification = true;
          this.reloadUploads();
        }
      });
  }

  private subscribeToCancel(): void {
    this.store
      .select(getIsCancelled)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isCancelled) => {
        if (isCancelled) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(
            ActionType.Cancelled,
            this.uploadedFileName
          );
          this.showToastNotification = true;
          this.reloadUploads();
        }
      });
  }

  private subscribeToResume(): void {
    this.store
      .select(getIsResumed)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isResumed) => {
        if (isResumed) {
          this.reloadUploads();
        }
      });
  }

  private subscribeToUploadedFileName(): void {
    this.store
      .select(getUploadedFileName)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((fileName) => {
        if (fileName) {
          this.uploadedFileName = fileName;
        }
      });
  }

  private subscribeToFileUploaded(): void {
    this.store
      .select(getIsFileUploaded)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isFileUploaded) => {
        if (isFileUploaded) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(ActionType.Uploaded, this.uploadedFileName);
          this.showToastNotification = true;
          this.uploadsFacade.clearFileUploaded();
        }
      });
  }

  private subscribeToFailedToLoadUploads(): void {
    this.store
      .select(getFailedToLoadUploads)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isFailedToLoadUploads) => {
        if (isFailedToLoadUploads) {
          this.toastConfig = this.toastControlService.getFailedToastConfig(ActionType.Loading);
          this.showToastNotification = true;
          this.loading = false;
        }
      });
  }

  private subscribeToFailedToUploadFile(): void {
    this.store
      .select(getFailedToUploadFile)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isFailedToUploadFile) => {
        if (isFailedToUploadFile) {
          this.toastConfig = this.toastControlService.getFailedToastConfig(
            ActionType.UploadingFailed,
            this.uploadedFileName
          );
          this.showToastNotification = true;
        }
      });
  }

  private subscribeToSelectedReports(): void {
    this.store
      .select(getSelectedResultUploadIds)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedResultUploadIds) => {
        this.resultUploadIds = selectedResultUploadIds;
      });
  }

  private subscribeToAnalyticsDownloadUrl(): void {
    this.store
      .select(getAnalyticsDownloadUrl)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((analyticsDownloadUrl) => {
        if (analyticsDownloadUrl) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(ActionType.GenerateAnalyticsReportSuccess);
          this.showToastNotification = true;
          this.uploadsService.downloadFile(analyticsDownloadUrl);
          this.uploadsFacade.clearSelectedResultUploads();
          this.uploadsFacade.clearAnalyticsReportDownloadUrl();
        }
      });
  }

  private subscribeToGenerateAnalyticsInProgress(): void {
    this.store
      .select(getAnalyticsGeneratingInProgress)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isGenerating) => {
        this.analyticsGeneratingInProgress = isGenerating;
        if (isGenerating) {
          this.toastConfig = this.toastControlService.getInfoToastConfig(
            ActionType.GeneratingAnalyticsReportInProgress
          );
          this.showToastNotification = true;
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  showToastNotificationChange(showToastNotification: boolean): void {
    this.showToastNotification = showToastNotification;
  }

  reloadUploads(): void {
    if (this.selectedTabIndex === UploadTypesTab.Uploads) {
      this.uploadsFacade.reloadFileUploadsGrid();
    } else {
      this.uploadsFacade.reloadResultUploadsGrid();
    }
  }

  setTotalResultCount(totalResultCount: number): void {
    this.totalResultCount = totalResultCount;
    this.loading = false;
  }

  onTabSelect(): void {
    if (this.selectedTabIndex !== this.previousTabIndex) {
      this.loading = true;
      this.allowMultiple = this.selectedTabIndex === UploadTypesTab.Reports;
      this.previousTabIndex = this.selectedTabIndex;
    }
  }

  generateAnalytics(): void {
    this.uploadsFacade.generateAnalyticsReport(this.resultUploadIds);
  }
}
