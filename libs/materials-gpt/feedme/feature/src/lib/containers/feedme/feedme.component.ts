import { Component, DestroyRef, OnInit } from '@angular/core';
import {
  getFailedToLoadUploads,
  getAreFilesUploaded,
  getFailedToUploadFiles,
  getAreFilesUploading,
  getLastLoadedAt,
  getUploadingFileNames,
  getSuccessfulUploadsFileNames,
  getFailedUploadsFileNames,
  getIsDeleted,
  MaterialsGptUploadsFacade,
  getSelectedFileName,
  getIsDownloading,
  getFailedToDownloadFile,
  getFailedToPreviewFile,
} from '@hcworkspace/materials-gpt/feedme/data-access';
import { ActionType, ToastConfig, UploadFile } from '@hcworkspace/materials-gpt/feedme/model';
import { Store } from '@ngrx/store';
import { ToastControlService } from '../../services/toast-control/toast-control.service';
import { SidebarFacade } from '@hcworkspace/materials-gpt/shared/data-access';
import { UploadDocumentsComponent } from '../../components/upload-documents/upload-documents.component';
import { CommonModule } from '@angular/common';
import { UploadsGridComponent } from '../../components/uploads-grid/uploads-grid.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SidebarComponent } from '@hcworkspace/materials-gpt/shared/feature';
import { EmptyPageComponent } from '../../components/empty-page/empty-page.component';
import { RefreshUploadsComponent } from '../../components/refresh-uploads/refresh-uploads.component';
import { ToastComponent } from '../../components/toast/toast.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DxTooltipModule } from 'devextreme-angular';

@Component({
  selector: 'mep-feedme',
  templateUrl: './feedme.component.html',
  styleUrls: ['./feedme.component.scss'],
  standalone: true,
  imports: [
    UploadDocumentsComponent,
    CommonModule,
    UploadsGridComponent,
    SharedUserInterfaceMepSpinnerModule,
    EmptyPageComponent,
    RefreshUploadsComponent,
    ToastComponent,
    SidebarComponent,
    DxTooltipModule,
  ],
})
export class FeedmeComponent implements OnInit {
  private readonly catalogSuppliersPageSize = 25;
  private readonly catalogSuppliersPageIndex = 1;
  areFilesUploading: boolean = false;
  uploads: UploadFile[];
  lastLoadedAt: Date;
  showToastNotification: boolean;
  toastConfig: ToastConfig;
  uploadingFileNames: string;
  successfulUploadsFileNames: string;
  failedUploadsFileNames: string;
  selectedFileName: string;
  totalResultCount: number;
  loading: boolean;
  isMiniSidebar: boolean = false;
  searchEnabled: boolean = false;

  constructor(
    private store: Store,
    private uploadsFacade: MaterialsGptUploadsFacade,
    private toastControlService: ToastControlService,
    private sidebarFacade: SidebarFacade,
    private destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.uploadsFacade.resetUploadsGridSearch();
    this.uploadsFacade.loadCatalogSuppliers(this.catalogSuppliersPageSize, this.catalogSuppliersPageIndex);
    this.subscribeToLastLoaded();
    this.subscribeToUploadingFileNames();
    this.subscribeToSuccessfulUploadsFileNames();
    this.subscribeToFailedUploadsFileNames();
    this.subscribeToSelectedFileName();
    this.subscribeToFilesUploading();
    this.subscribeToFilesUploaded();
    this.subscribeToFailedToLoadUploads();
    this.subscribeToFailedToUploadFiles();
    this.subscribeToDelete();
    this.subscribeToToggleSidebar();
    this.subscribeToDownload();
    this.subscribeToFailedToDownload();
    this.subscribeToFailedToPreview();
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

  private subscribeToFilesUploading(): void {
    this.store
      .select(getAreFilesUploading)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((areFilesUploading) => {
        if (areFilesUploading) {
          this.toastConfig = this.toastControlService.getInfoToastConfig(ActionType.Uploading, this.uploadingFileNames);
          this.showToastNotification = true;
        }
        this.areFilesUploading = areFilesUploading;
      });
  }

  private subscribeToUploadingFileNames(): void {
    this.store
      .select(getUploadingFileNames)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((fileNames) => {
        if (fileNames) {
          this.uploadingFileNames = fileNames;
        }
      });
  }

  private subscribeToSuccessfulUploadsFileNames(): void {
    this.store
      .select(getSuccessfulUploadsFileNames)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((fileNames) => {
        if (fileNames) {
          this.successfulUploadsFileNames = fileNames;
        }
      });
  }

  private subscribeToFailedUploadsFileNames(): void {
    this.store
      .select(getFailedUploadsFileNames)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((fileNames) => {
        if (fileNames) {
          this.failedUploadsFileNames = fileNames;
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

  private subscribeToFilesUploaded(): void {
    this.store
      .select(getAreFilesUploaded)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((areFilesUploaded) => {
        if (areFilesUploaded) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(
            ActionType.Uploaded,
            this.successfulUploadsFileNames
          );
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

  private subscribeToFailedToUploadFiles(): void {
    this.store
      .select(getFailedToUploadFiles)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isFailedToUploadFiles) => {
        if (isFailedToUploadFiles) {
          this.toastConfig = this.toastControlService.getFailedToastConfig(
            ActionType.UploadingFailed,
            this.failedUploadsFileNames
          );
          this.showToastNotification = true;
          this.uploadsFacade.clearFileUploaded();
        }
      });
  }

  private subscribeToDelete(): void {
    this.store
      .select(getIsDeleted)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isDeleted) => {
        if (isDeleted) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(ActionType.Deleted, this.selectedFileName);
          this.showToastNotification = true;
          this.reloadUploads();
        }
      });
  }

  private subscribeToToggleSidebar(): void {
    this.sidebarFacade.toggleSidebar$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((toggleSidebar) => {
      this.isMiniSidebar = toggleSidebar;
    });
  }

  private subscribeToDownload(): void {
    this.store
      .select(getIsDownloading)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isDownloading) => {
        if (isDownloading) {
          this.toastConfig = this.toastControlService.getInfoToastConfig(ActionType.Downloading, this.selectedFileName);
          this.showToastNotification = true;
        }
      });
  }

  private subscribeToFailedToDownload(): void {
    this.store
      .select(getFailedToDownloadFile)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((failedToDownloadFile) => {
        if (failedToDownloadFile) {
          this.toastConfig = this.toastControlService.getFailedToastConfig(
            ActionType.DownloadingFailed,
            this.selectedFileName
          );
          this.showToastNotification = true;
        }
      });
  }

  private subscribeToFailedToPreview(): void {
    this.store
      .select(getFailedToPreviewFile)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((failedToPreviewFile) => {
        if (failedToPreviewFile) {
          this.toastConfig = this.toastControlService.getFailedToastConfig(
            ActionType.PreviewFailed,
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
    this.uploadsFacade.reloadFileUploadsGrid();
  }

  setTotalResultCount(totalResultCount: number): void {
    this.totalResultCount = totalResultCount;
    this.loading = false;
  }

  toggleSearch(): void {
    this.searchEnabled = !this.searchEnabled;
    this.uploadsFacade.toggleUploadsGridSearch();
  }
}
