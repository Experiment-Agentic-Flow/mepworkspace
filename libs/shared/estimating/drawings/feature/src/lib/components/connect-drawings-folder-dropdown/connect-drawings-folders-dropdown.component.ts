import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  ACCEPTED_FILE_EXTENSIONS,
  ConnectFileOrFolderItem,
  Drawing,
  FILE_TYPE,
  FOLDER_TYPE,
} from '@hcworkspace/shared/estimating/drawings/model';
import { DxDropDownBoxComponent } from 'devextreme-angular';
import * as cloneDeep from 'lodash/cloneDeep';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-connect-drawings-folders-dropdown',
  templateUrl: './connect-drawings-folders-dropdown.component.html',
  styleUrls: ['./connect-drawings-folders-dropdown.component.scss'],
})
export class ConnectDrawingsDropdownFoldersComponent implements OnInit, OnDestroy {
  @ViewChild(DxDropDownBoxComponent, { static: false }) dropDownBox: DxDropDownBoxComponent;

  @Output() onFolderSelected = new EventEmitter<ConnectFileOrFolderItem[]>();

  activeDrawingsConnectFolder: ConnectFileOrFolderItem;
  drawingsFilesOrFolders$: Observable<ConnectFileOrFolderItem[]>;
  selectedFileIds: string[];
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private drawingsFacade: DrawingsFacade, private stateService: StateService) {
    this.drawingsFacade.connectFolderDropdownSelectedValue$.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      this.activeDrawingsConnectFolder = value;
    });
  }

  ngOnInit(): void {
    this.stateService.getFilesAndFolders();

    this.drawingsFilesOrFolders$ = combineLatest([
      this.stateService.filesAndFolders$,
      this.stateService.selectedProject$,
      this.drawingsFacade.allDrawings$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([filesAndFolders, selectedProject, drawings]) => {
        if (drawings.length === 0) {
          return [];
        }
        const filesAndFoldersItems = cloneDeep(filesAndFolders);
        const drawingsFilesOrFolders: ConnectFileOrFolderItem[] = filesAndFoldersItems.map((fileOrFolder) => {
          return {
            id: fileOrFolder.id,
            name: fileOrFolder.nm,
            parentId: fileOrFolder.pid === selectedProject.rootId ? undefined : fileOrFolder.pid,
            type: fileOrFolder.tp,
            selected: this.activeDrawingsConnectFolder?.id === fileOrFolder.id,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          };
        });

        const drawingsConnectFileIds = drawings.map((fileFolderItem) => fileFolderItem.connectFileId).filter(Boolean);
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
    );
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  onFolderSelectionChanged(folder: ConnectFileOrFolderItem) {
    this.dropDownBox.instance.close();
    if (!folder || !folder.selected) {
      this.drawingsFacade.setConnectFolderDropdownSelectedValue(null);
      this.drawingsFacade.setConnectSelectedDrawingFiles(null);
      return;
    }

    this.drawingsFacade.setConnectFolderDropdownSelectedValue(cloneDeep(folder));

    this.drawingsFilesOrFolders$.pipe(take(1)).subscribe((filesOrFolders) => {
      const selectedFiles: ConnectFileOrFolderItem[] = [];
      filesOrFolders.forEach((fileOrFolder) => {
        if (fileOrFolder.type === FILE_TYPE && this.isFileOrFolderInFolder(fileOrFolder, folder.id)) {
          selectedFiles.push(fileOrFolder);
        }
      });
      this.drawingsFacade.setConnectSelectedDrawingFiles(selectedFiles);
    });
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

  private isFileOrFolderInFolder(fileOrFolder: ConnectFileOrFolderItem, folderId: string): boolean {
    return fileOrFolder.parentId === folderId;
  }
  private isFileOrFolderInFolderOrNestedFolder(
    fileOrFolder: ConnectFileOrFolderItem,
    folderId: string,
    allFilesOrFolders: ConnectFileOrFolderItem[]
  ): boolean {
    if (this.isFileOrFolderInFolder(fileOrFolder, folderId)) {
      return true;
    }

    const parentFolder = allFilesOrFolders.find((f) => f.id === fileOrFolder.parentId);
    if (parentFolder) {
      return this.isFileOrFolderInFolderOrNestedFolder(parentFolder, folderId, allFilesOrFolders);
    }

    return false;
  }
}
