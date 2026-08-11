import { Component, computed, EventEmitter, input, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { ConnectFileOrFolderItem } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-file-list',
  templateUrl: './file-list.component.html',
  styleUrls: ['./file-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FileListComponent {
  @Input() fileName: string;
  @Input() projectIsEmpty: boolean;
  readonly activeFiles = input<ConnectFileOrFolderItem[]>([]);
  readonly allActiveFilesSelected = computed(() => this.activeFiles().every((file) => file.selected));
  @Input() documentManagerRouteLink: string;
  @Input() multiSelectionEnabled: boolean = true;
  @Output() toggleActiveFilesSelection = new EventEmitter<void>();
  @Output() onFileSelectionChanged = new EventEmitter<ConnectFileOrFolderItem>();

  toggleAllActiveFilesSelection() {
    this.toggleActiveFilesSelection.emit();
  }

  fileSelectionChanged(file: ConnectFileOrFolderItem) {
    this.onFileSelectionChanged.emit(file);
  }
}
