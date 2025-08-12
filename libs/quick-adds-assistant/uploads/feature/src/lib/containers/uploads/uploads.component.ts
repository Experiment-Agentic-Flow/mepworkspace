import { Component, OnInit } from '@angular/core';
import {
  getFailedToLoadUploads,
  getFailedToUploadCSVFile,
  getIsCancelled,
  getIsCsvUploaded,
  getIsCsvUploading,
  getIsPaused,
  getIsResumed,
  getLastLoadedAt,
  getUploadedFileName,
  QuickAddsAssistantUploadsFacade,
} from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { ActionType, ToastConfig, UploadFile } from '@hcworkspace/quick-adds-assistant/uploads/model';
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
  isCsvUploading: boolean = false;
  uploads: UploadFile[];
  lastLoadedAt: Date;
  showToastNotification: boolean;
  toastConfig: ToastConfig;
  uploadedFileName: string;
  totalResultCount: number;
  loading: boolean;

  constructor(
    private store: Store,
    private uploadsFacade: QuickAddsAssistantUploadsFacade,
    private toastControlService: ToastControlService
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.subscribeToLastLoaded();
    this.subscribeToUploadedFileName();
    this.subscribeToCSVUploading();
    this.subscribeToCSVUploaded();
    this.subscribeToFailedToLoadUploads();
    this.subscribeToFailedToUploadCSVFile();
    this.subscribeToPause();
    this.subscribeToCancel();
    this.subscribeToResume();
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

  private subscribeToCSVUploading(): void {
    this.store
      .select(getIsCsvUploading)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isCsvUploading) => {
        if (isCsvUploading) {
          this.toastConfig = this.toastControlService.getInfoToastConfig(ActionType.Uploading, this.uploadedFileName);
          this.showToastNotification = true;
        }
        this.isCsvUploading = isCsvUploading;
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
        console.log(isResumed)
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

  private subscribeToCSVUploaded(): void {
    this.store
      .select(getIsCsvUploaded)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isCsvUploaded) => {
        if (isCsvUploaded) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(ActionType.Uploaded, this.uploadedFileName);
          this.showToastNotification = true;
          this.uploadsFacade.clearCSVUploaded();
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

  private subscribeToFailedToUploadCSVFile(): void {
    this.store
      .select(getFailedToUploadCSVFile)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isFailedToUploadCSVFile) => {
        if (isFailedToUploadCSVFile) {
          this.toastConfig = this.toastControlService.getFailedToastConfig(
            ActionType.UploadingFailed,
            this.uploadedFileName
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
    this.uploadsFacade.reloadUploads();
  }

  setTotalResultCount(totalResultCount: number): void {
    this.totalResultCount = totalResultCount;
    this.loading = false;
  }
}
