import { Component, DestroyRef, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {
  getFailedToLoadUploads,
  getIsCancelled,
  getIsFileUploaded,
  getFailedToUploadFile,
  getIsFileUploading,
  getIsPaused,
  getIsResumed,
  getLastLoadedAt,
  QuickAddsAssistantUploadsFacade,
  getSelectedResultUploadIds,
  getAnalyticsDownloadUrl,
  UploadsService,
  getAnalyticsGeneratingInProgress,
  getSelectedFileName,
  getIsDeletedFromTrainingDataFailed,
  getIsDeletedFromTrainingData,
} from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import {
  ActionType,
  ToastConfig,
  UploadFile,
  UploadTypesTab,
  UploadTypesTabLabels,
} from '@hcworkspace/quick-adds-assistant/uploads/model';
import { Store } from '@ngrx/store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastControlService } from '../../services/toast-control/toast-control.service';

@Component({
  selector: 'mep-uploads',
  templateUrl: './uploads.component.html',
  styleUrls: ['./uploads.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UploadsComponent implements OnInit {
  isFileUploading: boolean = false;
  uploads: UploadFile[];
  lastLoadedAt: Date;
  showToastNotification: boolean;
  toastConfig: ToastConfig;
  selectedFileName: string;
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
    private uploadsService: UploadsService,
    private destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.subscribeToLastLoaded();
    this.subscribeToSelectedFileName();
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
    this.subscribeToDeleteTrainingData();
    this.subscribeToDeleteTrainingDataFailed();
  }

  private subscribeToLastLoaded(): void {
    this.store
      .select(getLastLoadedAt)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((lastLoadedAt) => {
        if (lastLoadedAt) {
          this.lastLoadedAt = lastLoadedAt;
        }
      });
  }

  private subscribeToFileUploading(): void {
    this.store
      .select(getIsFileUploading)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isFileUploading) => {
        if (isFileUploading) {
          this.toastConfig = this.toastControlService.getInfoToastConfig(ActionType.Uploading, this.selectedFileName);
          this.showToastNotification = true;
        }
        this.isFileUploading = isFileUploading;
      });
  }

  private subscribeToPause(): void {
    this.store
      .select(getIsPaused)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isPaused) => {
        if (isPaused) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(ActionType.Paused, this.selectedFileName);
          this.showToastNotification = true;
          this.reloadUploads();
        }
      });
  }

  private subscribeToCancel(): void {
    this.store
      .select(getIsCancelled)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isCancelled) => {
        if (isCancelled) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(
            ActionType.Cancelled,
            this.selectedFileName
          );
          this.showToastNotification = true;
          this.reloadUploads();
        }
      });
  }

  private subscribeToResume(): void {
    this.store
      .select(getIsResumed)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isResumed) => {
        if (isResumed) {
          this.reloadUploads();
        }
      });
  }

  private subscribeToSelectedFileName(): void {
    this.store
      .select(getSelectedFileName)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((fileName) => {
        if (fileName) {
          this.selectedFileName = fileName;
        }
      });
  }

  private subscribeToFileUploaded(): void {
    this.store
      .select(getIsFileUploaded)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isFileUploaded) => {
        if (isFileUploaded) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(ActionType.Uploaded, this.selectedFileName);
          this.showToastNotification = true;
          this.uploadsFacade.clearFileUploaded();
        }
      });
  }

  private subscribeToFailedToLoadUploads(): void {
    this.store
      .select(getFailedToLoadUploads)
      .pipe(takeUntilDestroyed(this.destroyRef))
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
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isFailedToUploadFile) => {
        if (isFailedToUploadFile) {
          this.toastConfig = this.toastControlService.getFailedToastConfig(
            ActionType.UploadingFailed,
            this.selectedFileName
          );
          this.showToastNotification = true;
        }
      });
  }

  private subscribeToSelectedReports(): void {
    this.store
      .select(getSelectedResultUploadIds)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((selectedResultUploadIds) => {
        this.resultUploadIds = selectedResultUploadIds;
      });
  }

  private subscribeToAnalyticsDownloadUrl(): void {
    this.store
      .select(getAnalyticsDownloadUrl)
      .pipe(takeUntilDestroyed(this.destroyRef))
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
      .pipe(takeUntilDestroyed(this.destroyRef))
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

  private subscribeToDeleteTrainingData(): void {
    this.store
      .select(getIsDeletedFromTrainingData)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isDeleted) => {
        if (isDeleted) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(
            ActionType.DeleteTrainingData,
            this.selectedFileName
          );
          this.showToastNotification = true;
        }
      });
  }

  private subscribeToDeleteTrainingDataFailed(): void {
    this.store
      .select(getIsDeletedFromTrainingDataFailed)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isFailedToDelete) => {
        if (isFailedToDelete) {
          this.toastConfig = this.toastControlService.getFailedToastConfig(
            ActionType.DeleteTrainingDataFailed,
            this.selectedFileName
          );
          this.showToastNotification = true;
        }
      });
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
