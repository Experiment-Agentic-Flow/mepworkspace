import { Component, OnInit } from '@angular/core';
import {
  getIsCsvUploading,
  getLastLoadedAt,
  QuickAddsAssistantUploadsFacade,
} from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import {
  ActionType,
  DEFAULT_RECORD_COUNT,
  FIRST_PAGE_NUMBER,
  ToastConfig,
  UploadFile,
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
  uploadsLoading: boolean = false;
  isCsvUploading: boolean = false;
  totalPages = 0;
  totalResultCount: number;
  pageNumber = 1;
  uploads: UploadFile[];
  lastLoadedAt: Date;
  showToastNotification: boolean;
  toastConfig: ToastConfig;

  constructor(
    private store: Store,
    private uploadsFacade: QuickAddsAssistantUploadsFacade,
    private toastControlService: ToastControlService
  ) {}

  ngOnInit(): void {
    this.subscribeToLastLoaded();
    this.subscribeToCSVUploading();
    this.subscribeToUploads();
    this.loadUploads();
  }

  private subscribeToLastLoaded(): void {
    this.store.select(getLastLoadedAt).subscribe((lastLoadedAt) => {
      if (lastLoadedAt) {
        this.lastLoadedAt = lastLoadedAt;
      }
    });
  }

  private subscribeToCSVUploading(): void {
    this.store.select(getIsCsvUploading).subscribe((isCsvUploading) => {
      if (isCsvUploading) {
        this.toastConfig = this.toastControlService.getInfoToastConfig(ActionType.Uploading, 'hey');
        this.showToastNotification = true;
      }
      this.isCsvUploading = isCsvUploading;
    });
  }

  private subscribeToUploads(): void {
    this.uploadsFacade.uploads$.pipe(takeUntil(this.unsubscribe$)).subscribe((uploads) => {
      this.uploads = uploads.items;
      this.totalResultCount = uploads.totalItems;
      this.uploadsLoading = uploads.loading;
      this.totalPages = uploads.totalPages;
    });
  }

  loadUploads(pageNumber: number = FIRST_PAGE_NUMBER): void {
    this.pageNumber = pageNumber;
    this.uploadsLoading = true;
    this.uploadsFacade.loadUploads(DEFAULT_RECORD_COUNT, FIRST_PAGE_NUMBER);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onPageChange(event: CustomEvent): void {
    this.loadUploads(event.detail);
  }

  showToastNotificationChange(showToastNotification: boolean): void {
    this.showToastNotification = showToastNotification;
  }
}
