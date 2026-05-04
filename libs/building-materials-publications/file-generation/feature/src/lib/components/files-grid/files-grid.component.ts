import { Component, CUSTOM_ELEMENTS_SCHEMA, effect, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import {
  Export,
  ExportFileActions,
  ExportFileStatus,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { DxTooltipModule } from 'devextreme-angular/ui/tooltip';
import { FileChangesTotalPipe } from '../../pipes/file-changes-total/file-changes-total.pipe';
import { NotificationsManagerService } from '../../services';
import { FileActionsMenuComponent } from './file-actions-menu/file-actions-menu.component';

@Component({
  selector: 'mep-files-grid',
  imports: [DxDataGridModule, DxTooltipModule, FileActionsMenuComponent, FileChangesTotalPipe],
  templateUrl: './files-grid.component.html',
  styleUrls: ['./files-grid.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FilesGridComponent {
  private readonly fileGenerationFacade = inject(FileGenerationFacade);
  private readonly notificationsManager = inject(NotificationsManagerService);

  protected readonly gridPageSize = 10;

  readonly files = input<Export[]>();

  readonly deletedFileName = toSignal(this.fileGenerationFacade.deletedExportFileName$, { initialValue: null });

  constructor() {
    effect(() => {
      const deletedFileName = this.deletedFileName();

      if (this.deletedFileName()) {
        this.notificationsManager.showSuccess(deletedFileName, 'was successfully deleted.');
      }
    });
  }

  executeFileAction(action: ExportFileActions, file: Export) {
    switch (action) {
      case ExportFileActions.Export:
        this.fileGenerationFacade.downloadFile(file.id, file.fileName);
        this.notificationsManager.showInfo(file.fileName, 'download has started. Please wait.');
        break;
      case ExportFileActions.Delete:
        if (file.status === ExportFileStatus.InProgress) {
          this.notificationsManager.showWarning(
            'File is in progress.',
            'Publication cannot be deleted while processing.'
          );

          return;
        } else {
          this.fileGenerationFacade.deleteExport(file.id);
        }
        break;
      // TODO: implement when BE will be ready
      // case ExportFileActions.Merge:
      //   this.fileGenerationFacade.mergeFile(file.id);
      //   break;
      // case ExportFileActions.ReRun:
      //   this.fileGenerationFacade.reRunFile(file.id);
      //   break;
    }
  }
}
