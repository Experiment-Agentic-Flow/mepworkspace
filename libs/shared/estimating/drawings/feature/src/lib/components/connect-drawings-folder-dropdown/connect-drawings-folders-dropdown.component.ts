import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  ACCEPTED_FILE_EXTENSIONS,
  ConnectFileOrFolderItem,
  Drawing,
  FILE_TYPE,
  FOLDER_TYPE,
} from '@hcworkspace/shared/estimating/drawings/model';
import { DxDropDownBoxComponent } from 'devextreme-angular';
import { combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-connect-drawings-folders-dropdown',
  templateUrl: './connect-drawings-folders-dropdown.component.html',
  styleUrls: ['./connect-drawings-folders-dropdown.component.scss'],
})
export class ConnectDrawingsDropdownFoldersComponent implements OnInit, OnChanges {
  @ViewChild(DxDropDownBoxComponent, { static: false }) dropDownBox: DxDropDownBoxComponent;

  @Input() drawings: Drawing[];
  @Output() onFolderSelected = new EventEmitter<ConnectFileOrFolderItem[]>();
  drawingsFilesOrFolders: ConnectFileOrFolderItem[];
  activeDrawingsConnectFolder: ConnectFileOrFolderItem;

  constructor(private drawingsFacade: DrawingsFacade, private stateService: StateService) {
    this.drawingsFacade.connectFolderDropdownSelectedValue$.subscribe((value) => {
      this.activeDrawingsConnectFolder = value;
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (!changes.firstChange && changes.drawings.currentValue !== changes.drawings.previousValue) {
      this.stateService.getFilesAndFolders();
    }
  }

  ngOnInit(): void {
    this.stateService.getFilesAndFolders();

    combineLatest([this.stateService.filesAndFolders$, this.stateService.selectedProject$])
      .pipe(
        map(([filesAndFolders, selectedProject]) => {
          const drawingsFilesOrFolders: ConnectFileOrFolderItem[] = filesAndFolders.map((fileOrFolder) => {
            return {
              id: fileOrFolder.id,
              name: fileOrFolder.nm,
              parentId: fileOrFolder.pid === selectedProject.rootId ? undefined : fileOrFolder.pid,
              type: fileOrFolder.tp,
              selected: this.activeDrawingsConnectFolder?.id === fileOrFolder.id,
              icon: './assets/shared/images/folder-closed.svg',
            };
          });

          const drawingsConnectFileIds = this.drawings
            .map((fileFolderItem) => fileFolderItem.connectFileId)
            .filter(Boolean);
          const filteredFolderItems = drawingsFilesOrFolders.filter(
            (item) => item.type == FOLDER_TYPE || drawingsConnectFileIds?.includes(item.id)
          );
          const filteredFoldersWithoutDrawings = this.filterFoldersWithoutDrawings(filteredFolderItems);

          return filteredFoldersWithoutDrawings.sort((a, b) => {
            return a.name.localeCompare(b.name, undefined, {
              numeric: true,
              sensitivity: 'base',
            });
          });
        })
      )
      .subscribe((fileItems) => {
        this.drawingsFilesOrFolders = fileItems;
      });
  }

  onFolderSelectionChanged(folder: ConnectFileOrFolderItem) {
    console.log(this.drawingsFilesOrFolders);
    this.drawingsFacade.setConnectFolderDropdownSelectedValue(folder);
    this.dropDownBox.instance.close();
    if (!folder) {
      this.onFolderSelected.emit(undefined);
      return;
    }

    const selectedFiles: ConnectFileOrFolderItem[] = [];
    this.drawingsFilesOrFolders.forEach((fileOrFolder) => {
      if (fileOrFolder.type === FILE_TYPE && this.isFileOrFolderInFolderOrNestedFolder(fileOrFolder, folder.id)) {
        selectedFiles.push(fileOrFolder);
      }
    });
    this.onFolderSelected.emit(selectedFiles);
  }

  private filterFoldersWithoutDrawings(allFoldersAndFiles: ConnectFileOrFolderItem[]) {
    const filteredFolderItems: ConnectFileOrFolderItem[] = [];

    for (let fileFolderItem of allFoldersAndFiles) {
      if (fileFolderItem.type !== FILE_TYPE) {
        continue;
      }

      const extensionOfFile = fileFolderItem.name.split('.').pop().toLowerCase();
      if (!ACCEPTED_FILE_EXTENSIONS.includes(extensionOfFile)) {
        continue;
      }

      this.addParentFolderRecursive(allFoldersAndFiles, filteredFolderItems, fileFolderItem);
      filteredFolderItems.push(fileFolderItem);
    }

    return filteredFolderItems;
  }

  private addParentFolderRecursive(
    allFoldersAndFiles: ConnectFileOrFolderItem[],
    filteredFolderItems: ConnectFileOrFolderItem[],
    fileOrFolder: ConnectFileOrFolderItem
  ) {
    if (!fileOrFolder?.parentId || filteredFolderItems.some((item) => item.id === fileOrFolder.parentId)) {
      return;
    }

    const parentFolder = allFoldersAndFiles.find((item) => item.id === fileOrFolder.parentId);

    filteredFolderItems.push(parentFolder);
    this.addParentFolderRecursive(allFoldersAndFiles, filteredFolderItems, parentFolder);
  }

  private isFileOrFolderInFolderOrNestedFolder(fileOrFolder: ConnectFileOrFolderItem, folderId: string): boolean {
    if (fileOrFolder.parentId === folderId) {
      return true;
    }

    const parentFolder = this.drawingsFilesOrFolders.find((f) => f.id === fileOrFolder.parentId);
    if (parentFolder) {
      return this.isFileOrFolderInFolderOrNestedFolder(parentFolder, folderId);
    }

    return false;
  }
}
