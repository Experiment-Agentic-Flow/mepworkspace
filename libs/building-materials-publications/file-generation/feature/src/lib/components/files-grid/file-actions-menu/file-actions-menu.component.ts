import {
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  input,
  output,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  ExportFileActions,
  ExportFileStatus,
  FileStatus,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { DxDropDownBoxModule, DxListModule } from 'devextreme-angular';
import { ConfirmationModalComponent } from '../../confirmation-modal/confirmation-modal.component';

interface ExportActionMenuItem {
  label: string;
  icon: string;
  value: ExportFileActions;
  confirmation?: {
    title: string;
    message: string;
    cancelButtonText: string;
    confirmButtonText: string;
  };
}

@Component({
  selector: 'mep-file-actions-menu',
  imports: [ConfirmationModalComponent, DxDropDownBoxModule, DxListModule],
  templateUrl: './file-actions-menu.component.html',
  styleUrls: ['./file-actions-menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileActionsMenuComponent {
  private readonly actionsConfig: Record<ExportFileActions, ExportActionMenuItem> = {
    [ExportFileActions.Export]: { label: 'Export', icon: 'export', value: ExportFileActions.Export },
    [ExportFileActions.Merge]: {
      label: 'Merge',
      icon: 'file_merge',
      value: ExportFileActions.Merge,
      confirmation: {
        title: 'Merge File',
        message: 'Are you sure you want to merge a file?',
        cancelButtonText: 'Cancel',
        confirmButtonText: 'Merge File',
      },
    },
    [ExportFileActions.Delete]: {
      label: 'Delete',
      icon: 'delete',
      value: ExportFileActions.Delete,
      confirmation: {
        title: 'Delete File',
        message: 'Are you sure you want to delete a file?',
        cancelButtonText: 'Cancel',
        confirmButtonText: 'Delete File',
      },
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
    [ExportFileStatus.MergeFailed]: [
      this.actionsConfig[ExportFileActions.Export],
      this.actionsConfig[ExportFileActions.Merge],
      this.actionsConfig[ExportFileActions.Delete],
    ],
    [ExportFileStatus.Failed]: [this.actionsConfig[ExportFileActions.Delete]],
    [ExportFileStatus.InProgress]: [],
    [ExportFileStatus.MergeInProgress]: [],
  };

  readonly fileStatus = input<FileStatus>();
  readonly menuItemSelected = output<ExportFileActions>();

  readonly actions = computed<ExportActionMenuItem[]>(() => this.actionsByStatus[this.fileStatus()] ?? []);
  readonly menuOpened = signal(false);
  readonly selectedAction = signal<ExportFileActions>(null);
  readonly confirmationModalConfig = computed(() => this.actionsConfig[this.selectedAction()]?.confirmation ?? null);

  isShowConfirmationModal = false;

  toggleMenu(isOpened?: boolean): void {
    if (isOpened === undefined) {
      this.menuOpened.update((opened) => !opened);
    } else {
      this.menuOpened.set(isOpened);
    }
  }

  itemSelected(action: ExportFileActions): void {
    this.selectedAction.set(action);

    if (this.actionsConfig[action].confirmation) {
      this.isShowConfirmationModal = true;
    } else {
      this.menuItemSelected.emit(action);
    }

    this.menuOpened.set(false);
  }

  confirmFileAction(isConfirmed: boolean): void {
    this.isShowConfirmationModal = false;
    if (isConfirmed) {
      this.menuItemSelected.emit(this.selectedAction());
    }
  }
}
