import { Component, OnInit } from '@angular/core';
import {
  getFailedToLoadUploads,
  getIsFileUploaded,
  getFailedToUploadFile,
  getIsFileUploading,
  getLastLoadedAt,
  getUploadedFileName,
  getIsDeleted,
  MaterialsGptUploadsFacade,
} from '@hcworkspace/materials-gpt/feedme/data-access';
import { ActionType, ToastConfig, UploadFile } from '@hcworkspace/materials-gpt/feedme/model';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { ToastControlService } from '../../services/toast-control/toast-control.service';

@Component({
  selector: 'mep-feedme',
  templateUrl: './feedme.component.html',
  styleUrls: ['./feedme.component.scss'],
  standalone: false,
})
export class FeedmeComponent implements OnInit {
  private readonly unsubscribe$ = new Subject<void>();
  isFileUploading: boolean = false;
  uploads: UploadFile[];
  lastLoadedAt: Date;
  showToastNotification: boolean;
  toastConfig: ToastConfig;
  uploadedFileName: string;
  totalResultCount: number;
  loading: boolean;

  constructor(
    private store: Store,
    private uploadsFacade: MaterialsGptUploadsFacade,
    private toastControlService: ToastControlService
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.subscribeToLastLoaded();
    this.subscribeToUploadedFileName();
    this.subscribeToFileUploading();
    this.subscribeToFileUploaded();
    this.subscribeToFailedToLoadUploads();
    this.subscribeToFailedToUploadFile();
    this.subscribeToDelete();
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

  private subscribeToDelete(): void {
    this.store
      .select(getIsDeleted)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isDeleted) => {
        if (isDeleted) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(
            ActionType.Deleted,
            this.uploadedFileName
          );
          this.showToastNotification = true;
          this.reloadUploads();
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
    this.uploadsFacade.reloadFileUploadsGrid();
  }

  setTotalResultCount(totalResultCount: number): void {
    this.totalResultCount = totalResultCount;
    this.loading = false;
  }
}
