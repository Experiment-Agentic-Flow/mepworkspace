import { Component, EventEmitter, OnDestroy, Output } from '@angular/core';
import { BehaviorSubject, combineLatest, Observable, Subject } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ACCEPTED_FILE_EXTENSIONS, DrawingFileOrFolder, FILE_TYPE } from '../../models/drawing-file-or-folder';

@Component({
  selector: 'mep-add-drawings',
  templateUrl: './add-drawings.component.html',
  styleUrls: ['./add-drawings.component.scss'],
})
export class AddDrawingsComponent implements OnDestroy {
  @Output() close = new EventEmitter();
  readonly addFromFileTabId = 'addFromFileId';
  activeTabId = this.addFromFileTabId;
  readonly uploadTabId = 'uploadDrawingId';
  readonly unsubscribe$ = new Subject();
  selectedEstimateName: string;
  selectedFileIds$ = new BehaviorSubject<string[]>([]);
  activeFolderId$ = new BehaviorSubject<string>('');
  FILE_TYPE = FILE_TYPE;

  drawingsFilesOrFolders$ = combineLatest([
    this.stateService.filesAndFolders$,
    this.stateService.selectedProject$,
  ]).pipe(
    map(([filesAndFolders, selectedProject]) => {
      const drawingsFilesOrFolders: DrawingFileOrFolder[] = filesAndFolders.map((fileOrFolder) => {
        return {
          id: fileOrFolder.id,
          name: fileOrFolder.nm,
          parentId: fileOrFolder.pid === selectedProject.rootId ? undefined : fileOrFolder.pid,
          type: fileOrFolder.tp,
          selected: false,
        };
      });

      return this.filterFoldersWithoutDrawings(drawingsFilesOrFolders);
    })
  );

  activeFiles$ = combineLatest([this.drawingsFilesOrFolders$, this.activeFolderId$, this.selectedFileIds$]).pipe(
    map(([drawingsFilesOrFolders, activeFolderId, selectedFileIds]) => {
      return drawingsFilesOrFolders
        .filter((fileOrFolder) => fileOrFolder.parentId === activeFolderId && fileOrFolder.type === FILE_TYPE)
        .map((file) => {
          return {
            ...file,
            selected: selectedFileIds.includes(file.id),
          };
        });
    })
  );

  allActiveFilesSelected$ = this.activeFiles$.pipe(
    map((activeFiles) => {
      return activeFiles.every((activeFile) => activeFile.selected);
    })
  );

  constructor(private stateService: StateService) {
    this.stateService.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.selectedEstimateName = selectedEstimate.name;
    });

    this.stateService.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedProject) => {
      this.stateService.getFilesAndFolders(selectedProject.id);
    });
  }

  private filterFoldersWithoutDrawings(allFoldersAndFiles: DrawingFileOrFolder[]) {
    const filteredFolderItems: DrawingFileOrFolder[] = [];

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
    allFoldersAndFiles: DrawingFileOrFolder[],
    filteredFolderItems: DrawingFileOrFolder[],
    fileOrFolder: DrawingFileOrFolder
  ) {
    if (!fileOrFolder.parentId || filteredFolderItems.some((item) => item.id === fileOrFolder.parentId)) {
      return;
    }

    const parentFolder = allFoldersAndFiles.find((item) => item.id === fileOrFolder.parentId);

    filteredFolderItems.push(parentFolder);
    this.addParentFolderRecursive(allFoldersAndFiles, filteredFolderItems, parentFolder);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  activateFolder(folderId: string) {
    this.activeFolderId$.next(folderId);
  }

  onFileSelectionChanged(file: DrawingFileOrFolder) {
    file.selected = !file.selected;

    const shouldBeSelected = file.selected;
    if (shouldBeSelected) {
      this.selectedFileIds$.next([...this.selectedFileIds$.value, file.id]);
    } else {
      this.selectedFileIds$.next(this.selectedFileIds$.value.filter((selectedFileId) => selectedFileId !== file.id));
    }
  }

  onFolderSelectionChanged(folder: DrawingFileOrFolder) {
    this.drawingsFilesOrFolders$.pipe(take(1)).subscribe((filesOrFolders) => {
      const uniqueSelectedFileIds = new Set(this.selectedFileIds$.value);
      filesOrFolders.forEach((fileOrFolder) => {
        if (
          fileOrFolder.type === FILE_TYPE &&
          this.isFileOrFolderInFolderOrNestedFolder(fileOrFolder, folder.id, filesOrFolders)
        ) {
          if (folder.selected) {
            uniqueSelectedFileIds.add(fileOrFolder.id);
          } else {
            uniqueSelectedFileIds.delete(fileOrFolder.id);
          }
        }
      });
      this.selectedFileIds$.next([...uniqueSelectedFileIds]);
    });
  }

  toggleActiveFilesSelection() {
    combineLatest([this.activeFiles$, this.allActiveFilesSelected$])
      .pipe(take(1))
      .subscribe(([activeFiles, allActiveFilesSelected]) => {
        const uniqueSelectedFileIds = new Set(this.selectedFileIds$.value);
        const shouldSelectActiveFiles = !allActiveFilesSelected;
        activeFiles.forEach((activeFile) => {
          if (shouldSelectActiveFiles) {
            uniqueSelectedFileIds.add(activeFile.id);
          } else {
            uniqueSelectedFileIds.delete(activeFile.id);
          }
        });
        this.selectedFileIds$.next([...uniqueSelectedFileIds]);
      });
  }

  private isFileOrFolderInFolderOrNestedFolder(
    fileOrFolder: DrawingFileOrFolder,
    folderId: string,
    allFilesOrFolders: DrawingFileOrFolder[]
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

  cancelAddDrawingsModal() {
    this.activeTabId = this.addFromFileTabId;
    this.close.emit();
  }

  onTabChange(event) {
    this.activeTabId = event.detail;
  }
}
