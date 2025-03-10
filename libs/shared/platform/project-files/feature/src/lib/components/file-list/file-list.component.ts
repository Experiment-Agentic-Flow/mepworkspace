import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { ConnectFileOrFolderItem } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-file-list',
  templateUrl: './file-list.component.html',
  styleUrls: ['./file-list.component.scss'],
  standalone: false
})
export class FileListComponent implements OnChanges {
  @Input() fileName: string;
  @Input() projectIsEmpty: boolean;
  @Input() activeFiles: ConnectFileOrFolderItem[];
  @Input() documentManagerRouteLink: string;
  @Input() multiSelectionEnabled: boolean = true;
  @Output() toggleActiveFilesSelection = new EventEmitter<void>();
  @Output() onFileSelectionChanged = new EventEmitter<ConnectFileOrFolderItem>();
  public allActiveFilesSelected = false;

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes.activeFiles) {
      this.allActiveFilesSelected = this.activeFiles.every((x) => x.selected);
    }
  }

  toggleAllActiveFilesSelection() {
    this.toggleActiveFilesSelection.emit();
  }

  fileSelectionChanged(file: ConnectFileOrFolderItem) {
    this.onFileSelectionChanged.emit(file);
  }
}
