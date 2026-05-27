import { I18nPluralPipe } from '@angular/common';
import {
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import { Export, ExportFileStatus } from '@hcworkspace/building-materials-publications/file-generation/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { format as formatDate } from 'date-fns';
import { NotificationsManagerService } from '../../services';
import { FilesGridComponent } from '../files-grid/files-grid.component';
import { GenerateFileButtonComponent } from '../generate-file-button/generate-file-button.component';

@Component({
  selector: 'mep-files-dashboard',
  imports: [FilesGridComponent, GenerateFileButtonComponent, I18nPluralPipe, SharedUserInterfaceMepSpinnerModule],
  templateUrl: './files-dashboard.component.html',
  styleUrls: ['./files-dashboard.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FilesDashboardComponent implements OnInit {
  @ViewChild('filesGrid') protected readonly filesGrid: FilesGridComponent;

  private readonly router = inject(Router);
  private readonly fileGenerationFacade = inject(FileGenerationFacade);
  private readonly notificationsManager = inject(NotificationsManagerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly exportFiles = signal<Export[]>(null);
  readonly totalFileItems = computed(() => this.exportFiles()?.length ?? 0);
  readonly loading = computed(() => !this.exportFiles());

  readonly isFailedToDownloadFile = toSignal(this.fileGenerationFacade.isFailedToDownloadFile$, {
    initialValue: false,
  });
  readonly downloadingFileName = toSignal(this.fileGenerationFacade.selectedDownloadingFileName$, {
    initialValue: null,
  });
  readonly deletedFileName = toSignal(this.fileGenerationFacade.deletedExportFileName$, { initialValue: null });
  readonly lastProcessedExport = toSignal(this.fileGenerationFacade.lastProcessedExport$, {
    initialValue: null,
  });

  protected readonly totalItemsMessageMapping: Record<string, string> = { '=1': '# file', other: '# files' };

  constructor() {
    effect(() => {
      const exportData = this.lastProcessedExport();

      if (exportData) {
        switch (exportData.status) {
          case ExportFileStatus.InProgress:
            this.notificationsManager.showInfo(exportData.fileName, 'file is generating. Please wait.');
            break;
          case ExportFileStatus.Ready:
            this.notificationsManager.showSuccess(exportData.fileName, 'file was generated.');
            break;
          case ExportFileStatus.Merged:
            this.notificationsManager.showSuccess(exportData.fileName, 'file was merged.');
            break;
          case ExportFileStatus.MergeFailed:
            this.notificationsManager.showError(exportData.fileName, 'file merge failed.');
            break;
          case ExportFileStatus.Failed:
            this.notificationsManager.showError(exportData.fileName, 'file generation failed.');
            break;
        }
      }
    });

    effect(() => {
      const deletedFileName = this.deletedFileName();

      if (deletedFileName) {
        this.notificationsManager.showSuccess(deletedFileName, 'was successfully deleted.');
      }
    });

    effect(() => {
      const isFailedToDownloadFile = this.isFailedToDownloadFile();
      const downloadingFileName = this.downloadingFileName();

      if (isFailedToDownloadFile && downloadingFileName) {
        this.notificationsManager.showError(downloadingFileName, 'download failed.');
      }
    });
  }

  ngOnInit(): void {
    this.fileGenerationFacade.getExports();

    this.fileGenerationFacade.getExports$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((exports) => {
      if (exports) {
        this.exportFiles.set(this.mapExportFiles(exports));
      }
    });
  }

  openGenerateNewFileWizard(): void {
    this.router.navigate(['/file-generation/wizard']);
  }

  private mapExportFiles(exports: Export[]): Export[] {
    return exports.map((exportItem) => ({
      ...exportItem,
      createdAt: exportItem.createdAt
        ? formatDate(new Date(exportItem.createdAt), 'LLL d y hh:mm a').toUpperCase()
        : exportItem.createdAt,
      mergeDate: exportItem.mergeDate
        ? formatDate(new Date(exportItem.mergeDate), 'LLL d y hh:mm a').toUpperCase()
        : exportItem.mergeDate,
    }));
  }
}
