import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ConnectFileOrFolderItem } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-file-list',
  templateUrl: './file-list.component.html',
  styleUrls: ['./file-list.component.scss'],
})
export class FileListComponent {
  @Input() fileName: string;
  @Input() allActiveFilesSelected: boolean;
  @Input() projectIsEmpty: boolean;
  @Input() activeFiles: ConnectFileOrFolderItem[];
  @Input() documentManagerRouteLink: string;
  @Input() multiSelectionEnabled: boolean = true;

  @Output() toggleActiveFilesSelection = new EventEmitter<void>();
  @Output() onFileSelectionChanged = new EventEmitter<ConnectFileOrFolderItem>();

  selectedFileId: string = '';
  toggleAllActiveFilesSelection() {
    this.toggleActiveFilesSelection.emit();
  }

  fileSelectionChanged(file: ConnectFileOrFolderItem) {
    if (this.multiSelectionEnabled) {
      this.onFileSelectionChanged.emit(file);
    } else {
      console.log('fileSelectionChanged', this.selectedFileId, file);
      let selectedFile = this.activeFiles.find((f) => f.id === this.selectedFileId);
      this.onFileSelectionChanged.emit(selectedFile);
    }
  }
}
