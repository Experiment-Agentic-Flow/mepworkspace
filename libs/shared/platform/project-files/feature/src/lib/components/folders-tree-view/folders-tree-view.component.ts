import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ConnectFileOrFolderItem, FILE_TYPE, FOLDER_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { DxTreeViewComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-tree-view-folders',
  templateUrl: './folders-tree-view.component.html',
  styleUrls: ['./folders-tree-view.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FoldersTreeViewComponent implements OnChanges, AfterViewInit {
  @Input() filesOrFolders: ConnectFileOrFolderItem[];
  @Input() selectedFileIds: string[];
  @Input() selectedFolderId: string;
  @Input() showCheckboxes: boolean = true;
  @Input() rootFolderId: string;
  @Output() onFolderIdActivated = new EventEmitter<string>();
  @Output() onFolderSelected = new EventEmitter<ConnectFileOrFolderItem>();
  @ViewChild(DxTreeViewComponent, { static: false }) treeView: DxTreeViewComponent;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.selectedFileIds) {
      this.refreshTreeSelectionFromSelectedFileIds();
    }
    if (!this.showCheckboxes && changes.selectedFolderId) {
      if (
        !changes.selectedFolderId.firstChange &&
        changes.selectedFolderId.previousValue &&
        !changes.selectedFolderId.currentValue
      ) {
        this.unselectAll();
      }
    }
  }

  private refreshTreeSelectionFromSelectedFileIds() {
    if (!this.treeView) {
      return;
    }

    this.filesOrFolders.forEach((fileOrFolder) => {
      if (fileOrFolder.type !== FILE_TYPE) {
        return;
      }

      const currentId = fileOrFolder.id;
      const shouldBeSelected = this.selectedFileIds.some((selectedFileId) => currentId === selectedFileId);
      if (shouldBeSelected) {
        if (!fileOrFolder.selected) {
          this.treeView.instance.selectItem(currentId);
        }
      } else {
        if (fileOrFolder.selected) {
          this.treeView.instance.unselectItem(currentId);
        }
      }
    });
  }

  private unselectAll() {
    if (!this.treeView) {
      return;
    }
    this.treeView.instance.unselectAll();
  }
  ngAfterViewInit() {
    if (!this.selectedFolderId || !this.treeView) {
      return;
    }
    this.treeView.instance.selectItem(this.selectedFolderId);
  }

  onItemClick(e: { itemData: ConnectFileOrFolderItem }) {
    this.onFolderIdActivated.emit(e.itemData.id);
  }

  onItemSelectionChanged(e: { itemData: ConnectFileOrFolderItem }) {
    const fileOrFolder = e.itemData;
    if (fileOrFolder.type === FOLDER_TYPE) {
      this.onFolderSelected.emit(e.itemData);
    }
  }

  onItemRendered(e: { itemElement: any; itemData: ConnectFileOrFolderItem }) {
    if (e.itemData.type === FILE_TYPE) {
      e.itemElement.parentElement.style.display = 'none';
    }
  }
}
