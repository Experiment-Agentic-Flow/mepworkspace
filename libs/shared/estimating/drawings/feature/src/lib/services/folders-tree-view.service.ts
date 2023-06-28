import { Injectable, OnDestroy } from '@angular/core';
import {
  ACCEPTED_FILE_EXTENSIONS,
  ConnectFileOrFolderItem,
  FILE_TYPE,
} from '@hcworkspace/shared/estimating/drawings/model';
import * as cloneDeep from 'lodash/cloneDeep';
import { combineLatest, Subject } from 'rxjs';
import { map } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class FoldersTreeViewService implements OnDestroy {
  private unsubscribe$ = new Subject();

  drawingsFilesOrFolders$ = combineLatest([
    this.stateService.filesAndFolders$,
    this.stateService.selectedProject$,
  ]).pipe(
    map(([filesAndFolders, selectedProject]) => {
      const filesAndFoldersItems = cloneDeep(filesAndFolders);
      const drawingsFilesOrFolders: ConnectFileOrFolderItem[] = filesAndFoldersItems.map((fileOrFolder) => {
        return {
          id: fileOrFolder.id,
          name: fileOrFolder.nm,
          parentId: fileOrFolder.pid === selectedProject.rootId ? undefined : fileOrFolder.pid,
          type: fileOrFolder.tp,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        };
      });

      const filteredFoldersWithoutDrawings = this.filterFoldersWithoutDrawings(drawingsFilesOrFolders);

      return filteredFoldersWithoutDrawings.sort((a, b) => {
        return a.name.localeCompare(b.name, undefined, {
          numeric: true,
          sensitivity: 'base',
        });
      });
    })
  );

  constructor(private stateService: StateService) {}

  isFileOrFolderInFolder(fileOrFolder: ConnectFileOrFolderItem, folderId: string): boolean {
    return fileOrFolder.parentId === folderId;
  }

  isFileOrFolderInFolderOrNestedFolder(
    fileOrFolder: ConnectFileOrFolderItem,
    folderId: string,
    allFilesOrFolders: ConnectFileOrFolderItem[]
  ): boolean {
    if (fileOrFolder.parentId === folderId) {
      return true;
    }

    const parentFolder = allFilesOrFolders.find((f) => f.id === fileOrFolder.parentId);
    if (parentFolder) {
      return this.isFileOrFolderInFolderOrNestedFolder(parentFolder, folderId, allFilesOrFolders);
    }

    return false;
  }

  filterFoldersWithoutDrawings(allFoldersAndFiles: ConnectFileOrFolderItem[]) {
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
