import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  Injector,
  OnDestroy,
  OnInit,
  viewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { UploadFileModalComponent } from '../../components/upload-file-modal/upload-file-modal.component';
import { EmptyFileProcessingScreenComponent } from '../../components/empty-file-processing-screen/empty-file-processing-screen.component';
import { FileProcessingDashboardGridComponent } from '../../components/file-processing-dashboard-grid/file-processing-dashboard-grid.component';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import {
  FileJob,
  FileMetadata,
  ToastNotificationType,
  User,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingStatusPollingService } from '../../services/file-processing-status-polling.service';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import { ModusWcAlert, ModusWcButton, ModusWcIcon, ModusWcToast } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'mep-file-processing-dashboard',
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    UploadFileModalComponent,
    EmptyFileProcessingScreenComponent,
    FileProcessingDashboardGridComponent,
    SharedUserInterfaceMepSpinnerModule,
    ModusWcAlert,
    ModusWcButton,
    ModusWcIcon,
    ModusWcToast,
  ],
  providers: [FileProcessingStatusPollingService],
  templateUrl: './file-processing-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./file-processing-dashboard.component.scss'],
})
export class FileProcessingDashboardComponent implements OnInit, OnDestroy {
  private readonly fileProcessingFacade = inject(FileProcessingFacade);
  private readonly statusPollingService = inject(FileProcessingStatusPollingService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  readonly toastService = inject(FileProcessingToastService);

  readonly uploadFileModal = viewChild(UploadFileModalComponent);
  readonly dashboardGrid = viewChild(FileProcessingDashboardGridComponent);

  readonly files = toSignal(this.fileProcessingFacade.fileProcessingJobs$, { initialValue: [] as FileJob[] });
  readonly users = toSignal(this.fileProcessingFacade.users$, { initialValue: [] as User[] });
  readonly allExpanded = computed(() => this.dashboardGrid()?.allExpanded() ?? false);

  ngOnInit(): void {
    effect(
      () => {
        const currentFiles = this.files();
        this.statusPollingService.sync(
          currentFiles,
          () => this.fileProcessingFacade.getFiles(),
          (file) =>
            this.toastService.show({
              message: `Job ${file.fileName} was completed.`,
              type: ToastNotificationType.Success,
            })
        );
      },
      { injector: this.injector }
    );

    this.fileProcessingFacade.comparisonApproved$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((approved) => {
      if (!approved) {
        return;
      }
      this.fileProcessingFacade.clearComparisonApproved();
      this.toastService.show({
        message: 'Please wait. Loading data to EDMS.',
        type: ToastNotificationType.Info,
      });
    });

    this.fileProcessingFacade.downloadRawFileFailure$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.toastService.show({
        message: 'Download unavailable. This file is no longer available.',
        type: ToastNotificationType.Error,
      });
    });

    this.fileProcessingFacade.getFiles();
    this.fileProcessingFacade.loadUsers();
  }

  ngOnDestroy(): void {
    this.statusPollingService.stopAll();
  }

  openModal(): void {
    this.uploadFileModal()?.openModal();
  }

  expandAll(): void {
    this.dashboardGrid()?.expandAll();
  }

  collapseAll(): void {
    this.dashboardGrid()?.collapseAll();
  }

  onMetadataChange(event: { fileId: string; changes: Partial<FileMetadata> }): void {
    this.fileProcessingFacade.saveFileMetadata(event.fileId, event.changes);
  }

  onDownloadFile(fileId: string): void {
    this.fileProcessingFacade.downloadRawFile(fileId);
  }
}
