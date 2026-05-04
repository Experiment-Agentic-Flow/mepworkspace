import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, ElementRef, input, output, ViewChild } from '@angular/core';
import {
  ExportFileActions,
  ExportFileStatus,
  FileStatus,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { ConfirmationModalComponent } from '../../confirmation-modal/confirmation-modal.component';

interface ExportActionMenuItem {
  label: string;
  icon: string;
  value: ExportFileActions;
  confirmation?: boolean;
}

@Component({
  selector: 'mep-file-actions-menu',
  imports: [ConfirmationModalComponent],
  templateUrl: './file-actions-menu.component.html',
  styleUrls: ['./file-actions-menu.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileActionsMenuComponent {
  @ViewChild('dropdownElement') dropdownElement: ElementRef<HTMLModusWcDropdownMenuElement>;

  private readonly actionsConfig: Record<ExportFileActions, ExportActionMenuItem> = {
    [ExportFileActions.Export]: { label: 'Export', icon: 'export', value: ExportFileActions.Export },
    [ExportFileActions.Merge]: { label: 'Merge', icon: 'file_merge', value: ExportFileActions.Merge },
    [ExportFileActions.Delete]: {
      label: 'Delete',
      icon: 'delete',
      value: ExportFileActions.Delete,
      confirmation: true,
    },
    [ExportFileActions.ReRun]: { label: 'Re-run', icon: 'export', value: ExportFileActions.ReRun },
  };
  private readonly actionsByStatus: Record<FileStatus, ExportActionMenuItem[]> = {
    [ExportFileStatus.Ready]: [
      this.actionsConfig[ExportFileActions.Export],
      this.actionsConfig[ExportFileActions.Merge],
      this.actionsConfig[ExportFileActions.Delete],
    ],
    [ExportFileStatus.Merged]: [
      this.actionsConfig[ExportFileActions.Export],
      this.actionsConfig[ExportFileActions.Delete],
    ],
    [ExportFileStatus.Failed]: [
      this.actionsConfig[ExportFileActions.ReRun],
      this.actionsConfig[ExportFileActions.Delete],
    ],
    [ExportFileStatus.InProgress]: [this.actionsConfig[ExportFileActions.Delete]],
  };

  readonly fileStatus = input<FileStatus>();
  readonly menuItemSelected = output<ExportFileActions>();

  readonly actions = computed<ExportActionMenuItem[]>(() => this.actionsByStatus[this.fileStatus()] ?? []);

  isShowConfirmationModal = false;

  itemSelected(action: ExportFileActions): void {
    if (action === ExportFileActions.Delete) {
      this.isShowConfirmationModal = true;
    } else {
      this.menuItemSelected.emit(action);
    }

    if (this.dropdownElement) {
      this.dropdownElement.nativeElement.menuVisible = false;
    }
  }

  confirmDeleteFile(isConfirmed: boolean): void {
    this.isShowConfirmationModal = false;
    if (isConfirmed) {
      this.menuItemSelected.emit(ExportFileActions.Delete);
    }
  }
}
