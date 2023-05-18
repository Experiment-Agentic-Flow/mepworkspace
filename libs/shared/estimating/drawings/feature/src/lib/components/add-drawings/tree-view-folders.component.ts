import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';
import { DrawingFileOrFolder, FILE_TYPE, FOLDER_TYPE } from '../../models/drawing-file-or-folder';

@Component({
  selector: 'mep-tree-view-folders',
  templateUrl: './tree-view-folders.component.html',
  styleUrls: ['./tree-view-folders.component.scss'],
})
export class TreeViewFoldersComponent implements OnChanges {
  @Input() drawingsFilesOrFolders: DrawingFileOrFolder[];
  @Input() selectedFileIds: string[];
  @Output() onFolderIdActivated = new EventEmitter<string>();
  @Output() onFolderSelected = new EventEmitter<DrawingFileOrFolder>();
  @ViewChild(DxTreeViewComponent, { static: false }) treeView: DxTreeViewComponent;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.selectedFileIds) {
      this.refreshTreeSelectionFromSelectedFileIds();
    }
  }

  private refreshTreeSelectionFromSelectedFileIds() {
    if (!this.treeView) {
      return;
    }

    this.drawingsFilesOrFolders.forEach((fileOrFolder) => {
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

  onItemClick(e: { itemData: DrawingFileOrFolder }) {
    this.onFolderIdActivated.emit(e.itemData.id);
  }

  onItemSelectionChanged(e: { itemData: DrawingFileOrFolder }) {
    const fileOrFolder = e.itemData;
    if (fileOrFolder.type === FOLDER_TYPE) {
      this.onFolderSelected.emit(e.itemData);
    }
  }

  hideDrawingsInFoldersTree(e: { itemElement: any; itemData: DrawingFileOrFolder }) {
    if (e.itemData.type === FILE_TYPE) {
      e.itemElement.parentElement.style.display = 'none';
    }
  }
}
