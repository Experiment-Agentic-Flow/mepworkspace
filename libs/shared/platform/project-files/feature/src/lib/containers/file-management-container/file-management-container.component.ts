import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ConnectFileOrFolderItem } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-file-management-container',
  templateUrl: './file-management-container.component.html',
  styleUrls: ['./file-management-container.component.scss'],
})
export class FileManagementContainerComponent {
  @Input() filesOrFolders: ConnectFileOrFolderItem[];
  @Input() selectedFileIds: string[];
  @Input() rootFolderId: string;
  @Output() onFolderIdActivated = new EventEmitter<string>();
  @Output() onFolderSelected = new EventEmitter<ConnectFileOrFolderItem>();

  @Input() fileName: string;
  @Input() allActiveFilesSelected: boolean;
  @Input() projectIsEmpty: boolean;
  @Input() activeFiles: ConnectFileOrFolderItem[];
  @Input() documentManagerRouteLink: string;
  @Output() toggleActiveFilesSelection = new EventEmitter<void>();
  @Output() onFileSelectionChanged = new EventEmitter<ConnectFileOrFolderItem>();

  activateFolder(folderId: string) {
    this.onFolderIdActivated.emit(folderId);
  }

  onFolderSelectionChanged(folder: ConnectFileOrFolderItem) {
    this.onFolderSelected.emit(folder);
  }

  toggleAllActiveFilesSelection() {
    this.toggleActiveFilesSelection.emit();
  }

  fileSelectionChanged(file: ConnectFileOrFolderItem) {
    this.onFileSelectionChanged.emit(file);
  }
}
